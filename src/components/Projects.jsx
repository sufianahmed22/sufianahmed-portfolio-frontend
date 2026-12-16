import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Code2,
  Eye,
  FolderGit2,
  Globe,
  Layers,
  LayoutGrid,
  List,
  Sparkles,
  X,
} from 'lucide-react';
import Section from './Section';
import { trackClick } from '../lib/analytics';
import { GitHubIcon, TechIcon } from './DevIcons';

const FALLBACK_IMAGES = {
  'pakistan-ai': '/images/project-pakistan-ai.jpg',
  taskflow: '/images/project-taskflow.jpg',
};

function getHost(url) {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, '') : '';
  } catch {
    return '';
  }
}

/**
 * Browser-framed project showcase card with bespoke fallback screenshot,
 * hover video preview, tech-stack icons, and interactive quick-inspect modal.
 */
function ProjectCard({ project, layout = 'grid', onInspect }) {
  const imageSrc = project.image || FALLBACK_IMAGES[project.id] || '';
  const hasMedia = Boolean(imageSrc || project.video);
  const host = getHost(project.url);
  const isList = layout === 'list';

  return (
    <article
      id={`project-${project.id}`}
      className={`group relative flex overflow-hidden rounded-xl border border-line bg-surface/85 shadow-panel backdrop-blur-md
                 transition-all duration-300 ease-snap hover:-translate-y-1 hover:border-azure/60 hover:shadow-lift
                 focus-within:-translate-y-1 focus-within:shadow-lift ${
                   isList ? 'flex-col md:flex-row' : 'flex-col'
                 }`}
    >
      {/* Luminous cyan-indigo top sheen bar on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-20 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-azure via-cyan-300 to-violet transition-transform
                   duration-500 ease-snap group-hover:scale-x-100 group-focus-within:scale-x-100
                   motion-reduce:transition-none"
      />

      {/* Browser-framed visual preview */}
      <div
        className={`relative flex flex-col overflow-hidden border-line bg-base ${
          isList ? 'border-b md:w-[46%] md:shrink-0 md:border-b-0 md:border-r' : 'border-b'
        }`}
      >
        {/* Minimal browser chrome bar */}
        <div className="flex items-center justify-between border-b border-line-soft bg-raised/90 px-3.5 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose/80" />
            <span className="h-2 w-2 rounded-full bg-brass/80" />
            <span className="h-2 w-2 rounded-full bg-jade/80" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded bg-base/80 px-2.5 py-0.5 font-mono text-[11px] text-muted">
            <Globe className="h-3 w-3 text-jade" aria-hidden="true" />
            {host || `${project.id}.app`}
          </span>
          <span className="font-mono text-[11px] tabular text-muted">{project.year}</span>
        </div>

        <div className="relative aspect-[16/10] overflow-hidden bg-raised">
          {project.video ? (
            <video
              src={project.video}
              poster={imageSrc || undefined}
              muted
              loop
              playsInline
              preload="none"
              className="h-full w-full object-cover"
              onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
              onMouseLeave={(e) => e.currentTarget.pause()}
            />
          ) : hasMedia ? (
            <img
              src={imageSrc}
              alt={`${project.title} — interface preview`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-snap group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface via-raised to-base p-6 text-center">
              <Code2 className="h-8 w-8 text-brass" aria-hidden="true" />
              <p className="font-display text-step-1 font-bold text-text">{project.title}</p>
              <p className="font-mono text-[11px] text-muted">{(project.tags || []).join(' · ')}</p>
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-base/75 via-transparent to-transparent opacity-70"
          />

          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            {project.featured && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/40 bg-base/85 px-2.5 py-1 font-mono text-[11px] text-brass backdrop-blur-sm">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Featured build
              </span>
            )}
            <button
              type="button"
              onClick={() => onInspect(project)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-line bg-base/90 px-2.5 py-1 font-mono text-[11px] text-text backdrop-blur-sm transition-colors hover:border-azure hover:text-azure"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Inspect
            </button>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-step-2 font-bold text-text">{project.title}</h3>
            {project.role && (
              <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[12px] text-azure">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                {project.role}
              </p>
            )}
          </div>
        </div>

        <p className="mt-3 text-step-0 leading-relaxed text-muted">{project.blurb}</p>

        <ul className="mt-5 flex flex-wrap gap-2">
          {(project.tags || []).map((tag) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1.5 rounded-md border border-line-soft bg-raised/80 px-2.5 py-1 text-step--1 font-medium text-text"
            >
              <TechIcon name={tag} className="h-3.5 w-3.5 shrink-0" />
              <span>{tag}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-2.5 border-t border-line-soft pt-5">
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noreferrer noopener"
              className="btn btn-primary py-2"
              onClick={() => trackClick(`project:${project.id}:visit`)}
            >
              <span>Live demo</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          {project.repo && (
            <a
              href={project.repo}
              target="_blank"
              rel="noreferrer noopener"
              className="btn btn-ghost py-2"
              onClick={() => trackClick(`project:${project.id}:code`)}
            >
              <GitHubIcon className="h-4 w-4" />
              <span>Source</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => onInspect(project)}
            className="btn btn-quiet ml-auto px-2.5 py-2 text-step--1 hover:text-azure"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}

/** Interactive modal to inspect project screenshot, stack, and links. */
function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;
  const imageSrc = project.image || FALLBACK_IMAGES[project.id] || '';
  const host = getHost(project.url);

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} project details`}
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-line bg-surface shadow-lift animate-rise-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line bg-base/80 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <FolderGit2 className="h-4 w-4 text-azure" aria-hidden="true" />
            <h3 className="font-display text-step-1 font-bold text-text">{project.title}</h3>
            {project.year && (
              <span className="rounded border border-line-soft bg-raised px-2 py-0.5 font-mono text-[11px] text-muted">
                {project.year}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-line bg-raised p-1.5 text-muted transition-colors hover:text-text"
            aria-label="Close project preview"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {(imageSrc || project.video) && (
          <div className="relative aspect-[16/9] border-b border-line bg-base">
            {project.video ? (
              <video
                src={project.video}
                poster={imageSrc || undefined}
                controls
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={imageSrc}
                alt={`${project.title} preview`}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        )}

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {project.role && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-azure">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                {project.role}
              </span>
            )}
            {host && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-muted">
                <Globe className="h-3.5 w-3.5 text-jade" aria-hidden="true" />
                {host}
              </span>
            )}
          </div>

          <p className="mt-3 text-step-0 leading-relaxed text-muted">{project.blurb}</p>

          <div className="mt-5">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-muted">Tech Stack</p>
            <ul className="flex flex-wrap gap-2">
              {(project.tags || []).map((tag) => (
                <li
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-md border border-line bg-raised px-3 py-1 text-step--1 font-medium text-text"
                >
                  <TechIcon name={tag} className="h-3.5 w-3.5" />
                  <span>{tag}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line-soft pt-5">
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-primary"
                onClick={() => trackClick(`modal:${project.id}:visit`)}
              >
                Open live site
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {project.repo && (
              <a
                href={project.repo}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-ghost"
                onClick={() => trackClick(`modal:${project.id}:code`)}
              >
                <GitHubIcon className="h-4 w-4" />
                View repository
              </a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Projects({ projects = [] }) {
  const [filter, setFilter] = useState('All');
  const [layout, setLayout] = useState('grid'); // 'grid' | 'list'
  const [inspected, setInspected] = useState(null);

  const filters = useMemo(() => {
    if (projects.length < 2) return [];
    const seen = new Set();
    projects.forEach((p) => (p.tags || []).forEach((t) => seen.add(t)));
    if (seen.size < 2) return [];
    return ['All', ...Array.from(seen).sort()];
  }, [projects]);

  const shown = filter === 'All' ? projects : projects.filter((p) => (p.tags || []).includes(filter));

  return (
    <Section
      id="work"
      kicker="Selected builds"
      icon={FolderGit2}
      heading="Work"
      aside={projects.length ? `${projects.length} ${projects.length === 1 ? 'project' : 'projects'} · production` : undefined}
    >
      {projects.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          {filters.length > 1 ? (
            <div className="flex flex-wrap items-center gap-2">
              {filters.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    setFilter(name);
                    trackClick(`filter:${name}`);
                  }}
                  aria-pressed={filter === name}
                  className={`pressable inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-step--1 font-medium ${
                    filter === name
                      ? 'border-azure/70 bg-azure/15 text-azure shadow-[0_0_18px_-6px_rgba(56,189,248,0.45)]'
                      : 'border-line bg-surface/80 text-muted hover:border-line hover:text-text'
                  }`}
                >
                  {name !== 'All' && <TechIcon name={name} className="h-3.5 w-3.5" />}
                  <span>{name}</span>
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}

          <div className="inline-flex rounded-lg border border-line bg-surface/80 p-0.5">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              aria-pressed={layout === 'grid'}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                layout === 'grid' ? 'bg-raised text-azure' : 'text-muted hover:text-text'
              }`}
              title="Grid layout"
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setLayout('list')}
              aria-pressed={layout === 'list'}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                layout === 'list' ? 'bg-raised text-azure' : 'text-muted hover:text-text'
              }`}
              title="List layout"
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              Showcase
            </button>
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <p className="text-step-1 text-muted">No projects published yet.</p>
      ) : shown.length === 0 ? (
        <p className="text-step-0 text-muted">
          Nothing built with {filter} yet.{' '}
          <button type="button" className="text-brass underline" onClick={() => setFilter('All')}>
            Show everything
          </button>
        </p>
      ) : (
        <div
          key={`${filter}-${layout}`}
          className={`grid animate-rise-in gap-6 ${layout === 'grid' ? 'md:grid-cols-2' : 'grid-cols-1'}`}
        >
          {shown.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              layout={layout}
              onInspect={(item) => {
                trackClick(`project:${item.id}:inspect`);
                setInspected(item);
              }}
            />
          ))}
        </div>
      )}

      <ProjectModal project={inspected} onClose={() => setInspected(null)} />
    </Section>
  );
}
