import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Cpu } from 'lucide-react';
import Section from './Section';
import { useReducedMotion } from '../lib/hooks';
import { LayerIcon, TechIcon } from './DevIcons';

/**
 * Skills grouped by architectural layer. Each skill displays a matching tech
 * icon and a segmented meter; clicking or hovering reveals layer notes and
 * proficiency readouts.
 */
const LAYERS = {
  'Front end': {
    ink: '#38BDF8',
    note: 'What the user sees and touches — state, rendering and the detail that makes it feel quick.',
  },
  'Back end': {
    ink: '#818CF8',
    note: 'The API, the data model and the rules. Where correctness and response times are decided.',
  },
  Tools: {
    ink: '#34D399',
    note: 'Build, storage and deployment — the plumbing that gets work from a branch to a live URL.',
  },
};

function Meter({ level, ink, animate }) {
  const total = 10;
  const filled = Math.round((level / 100) * total);
  const [shown, setShown] = useState(animate ? 0 : filled);

  useEffect(() => {
    if (!animate) {
      setShown(filled);
      return undefined;
    }
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= filled) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, [animate, filled]);

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex gap-[3px]" role="img" aria-label={`${level} out of 100`}>
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className="h-2.5 w-1.5 rounded-[1px] transition-colors duration-200"
            style={{ background: i < shown ? ink : '#2B3547' }}
          />
        ))}
      </div>
      <span className="w-8 text-right font-mono text-[11px] tabular text-muted">{level}%</span>
    </div>
  );
}

export default function Skills({ skills = [] }) {
  const groups = skills.reduce((acc, skill) => {
    const group = skill.group || 'Tools';
    acc[group] = acc[group] || [];
    acc[group].push(skill);
    return acc;
  }, {});

  const wrapRef = useRef(null);
  const reduced = useReducedMotion();
  const [animate, setAnimate] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState('All');

  useEffect(() => {
    const node = wrapRef.current;
    if (!node || reduced) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimate(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  const groupNames = Object.keys(groups);
  const visibleGroups = selectedGroup === 'All' ? Object.entries(groups) : [[selectedGroup, groups[selectedGroup] || []]];

  return (
    <Section
      id="skills"
      kicker="Technical stack"
      icon={Cpu}
      heading="Skills"
      aside={`${skills.length} tools across ${groupNames.length} layers`}
    >
      {groupNames.length > 1 && (
        <div className="mb-7 flex flex-wrap items-center gap-2">
          {['All', ...groupNames].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setSelectedGroup(name)}
              aria-pressed={selectedGroup === name}
              className={`pressable inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-step--1 font-medium ${
                selectedGroup === name
                  ? 'border-azure/70 bg-azure/15 text-azure shadow-[0_0_18px_-6px_rgba(56,189,248,0.45)]'
                  : 'border-line bg-surface/80 text-muted hover:text-text'
              }`}
            >
              {name !== 'All' && <LayerIcon group={name} className="h-3.5 w-3.5" />}
              <span>{name}</span>
            </button>
          ))}
        </div>
      )}

      <div
        ref={wrapRef}
        className={`grid gap-5 ${selectedGroup === 'All' ? 'md:grid-cols-3' : 'md:grid-cols-1 max-w-2xl'}`}
      >
        {visibleGroups.map(([group, items]) => {
          const layer = LAYERS[group] || LAYERS.Tools;
          const isPinned = pinned === group;
          const active = isPinned || hovered === group || selectedGroup !== 'All';
          return (
            <div
              key={group}
              onMouseEnter={() => setHovered(group)}
              onMouseLeave={() => setHovered(null)}
              className={`panel overflow-hidden transition-all duration-300 ease-snap ${
                active ? '-translate-y-1 shadow-lift' : ''
              }`}
              style={active ? { borderColor: layer.ink } : undefined}
            >
              <h3>
                <button
                  type="button"
                  onClick={() => setPinned(isPinned ? null : group)}
                  aria-expanded={active}
                  aria-controls={`layer-${group.replace(/\s+/g, '-')}`}
                  className="pressable flex w-full items-center gap-2.5 border-b border-line px-5 py-4 text-left"
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line-soft bg-base"
                    style={{ color: layer.ink }}
                  >
                    <LayerIcon group={group} className="h-4 w-4" />
                  </span>
                  <span className="font-display text-step-1 font-semibold text-text">{group}</span>
                  <span className="ml-auto font-mono text-[12px] tabular text-muted">{items.length}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-muted transition-transform duration-300 ease-snap"
                    style={{ transform: active ? 'rotate(180deg)' : 'none' }}
                    aria-hidden="true"
                  />
                </button>
              </h3>

              <p
                id={`layer-${group.replace(/\s+/g, '-')}`}
                className="overflow-hidden px-5 text-step--1 leading-relaxed text-muted transition-all duration-300 ease-snap"
                style={{ maxHeight: active ? 115 : 0, opacity: active ? 1 : 0, paddingTop: active ? 14 : 0 }}
              >
                {layer.note}
              </p>

              <ul className="divide-y divide-line-soft">
                {items.map((skill) => (
                  <li
                    key={skill.name}
                    className="flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-raised/40"
                  >
                    <span className="flex min-w-0 items-center gap-2.5 text-step-0 text-text">
                      <TechIcon name={skill.name} className="h-4 w-4 shrink-0" />
                      <span className="truncate">{skill.name}</span>
                    </span>
                    <Meter level={skill.level} ink={layer.ink} animate={animate} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
