import { useState } from 'react';
import { Briefcase, Database, Layers, MapPin, Rocket, Server, User, Zap } from 'lucide-react';
import Section from './Section';

const WORKFLOW_STEPS = [
  {
    id: 'api',
    step: '01',
    title: 'API & Data Model',
    icon: Server,
    color: '#38BDF8',
    summary: 'Schema design in MongoDB/Postgres with predictable REST endpoints, validation, and clean error contracts.',
    deliverables: ['MongoDB / Mongoose schemas', 'Express REST endpoints', 'Auth & rate limiting'],
  },
  {
    id: 'ui',
    step: '02',
    title: 'Fast React UI',
    icon: Zap,
    color: '#818CF8',
    summary: 'Component-driven interfaces with optimistic updates, keyboard support, and sub-second first paint.',
    deliverables: ['Responsive Tailwind UI', 'Accessible interactions', 'Code-split bundles'],
  },
  {
    id: 'ship',
    step: '03',
    title: 'Ship & Monitor',
    icon: Rocket,
    color: '#34D399',
    summary: 'Production builds deployed with SEO metadata, zero-downtime routing, and real-world speed checks.',
    deliverables: ['Netlify / Vercel deploys', 'SEO & OpenGraph tags', 'Performance tuning'],
  },
];

function factIcon(label = '') {
  const lower = label.toLowerCase();
  if (lower.includes('stack')) return Layers;
  if (lower.includes('based') || lower.includes('where') || lower.includes('location')) return MapPin;
  if (lower.includes('open') || lower.includes('role') || lower.includes('work')) return Briefcase;
  return Database;
}

export default function About({ about }) {
  const [activeStep, setActiveStep] = useState(0);
  const current = WORKFLOW_STEPS[activeStep] || WORKFLOW_STEPS[0];
  const CurrentIcon = current.icon;

  return (
    <Section id="about" kicker="Engineering approach" icon={User} heading={about.heading}>
      <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
        {/* Left: Bio + Interactive How I Ship pipeline */}
        <div>
          <div className="space-y-5">
            {(about.body || []).map((paragraph, index) => (
              <p key={index} className="text-step-1 leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="panel mt-9 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-base/60 px-4 py-3">
              <span className="font-mono text-[12px] uppercase tracking-wider text-azure">
                How a project ships
              </span>
              <div className="flex flex-wrap gap-1.5">
                {WORKFLOW_STEPS.map((item, idx) => {
                  const active = idx === activeStep;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      aria-pressed={active}
                      className={`pressable inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                        active
                          ? 'border-azure/70 bg-azure/15 text-azure shadow-[0_0_16px_-6px_rgba(56,189,248,0.45)]'
                          : 'border-line-soft bg-surface text-muted hover:text-text'
                      }`}
                    >
                      <span>{item.step}</span>
                      <span>{item.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-start gap-3.5">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-base"
                  style={{ color: current.color }}
                >
                  <CurrentIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-step-1 font-semibold text-text">
                    {current.step}. {current.title}
                  </h3>
                  <p className="mt-1.5 text-step-0 leading-relaxed text-muted">{current.summary}</p>
                </div>
              </div>

              <ul className="mt-4 grid gap-2 sm:grid-cols-3">
                {current.deliverables.map((item) => (
                  <li
                    key={item}
                    className="rounded-md border border-line-soft bg-base/75 px-3 py-2 font-mono text-[11px] text-text"
                  >
                    <span className="mr-1.5 text-azure">→</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Quick Facts + Focus summary */}
        <div className="space-y-5 self-start">
          <dl className="panel divide-y divide-line-soft">
            {(about.facts || []).map((fact) => {
              const Icon = factIcon(fact.label);
              return (
                <div key={fact.label} className="flex items-start gap-3.5 p-5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-azure/30 bg-azure/10 text-azure">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="font-mono text-[12px] uppercase tracking-wider text-azure">{fact.label}</dt>
                    <dd className="mt-1 text-step-0 text-text">{fact.value}</dd>
                  </div>
                </div>
              );
            })}
          </dl>

          <div className="panel-flat p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Primary focus</p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {[
                { label: 'Frontend', value: 'React + Tailwind' },
                { label: 'Backend', value: 'Node + Express' },
                { label: 'Database', value: 'MongoDB / SQL' },
                { label: 'Delivery', value: 'Fast & accessible' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-md border border-line-soft bg-base/70 p-3">
                  <p className="font-mono text-[11px] text-muted">{stat.label}</p>
                  <p className="mt-0.5 font-display text-step--1 font-semibold text-text">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
