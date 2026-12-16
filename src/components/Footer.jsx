import { ArrowUp, Code2, Mail, Terminal } from 'lucide-react';
import { trackClick } from '../lib/analytics';

export default function Footer({ content }) {
  const year = new Date().getFullYear();
  const { site = {}, hero = {}, contact = {} } = content;

  return (
    <footer className="relative z-10 border-t border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-azure/40 bg-gradient-to-br from-azure/20 to-violet/20 text-azure shadow-[0_0_18px_-6px_rgba(56,189,248,0.45)]">
            <Terminal className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-step-1 font-bold tracking-tightest text-text">
              {hero.name}
              <span className="text-shine">.dev</span>
            </p>
            <p className="text-step--1 text-muted">{hero.role}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-step--1 text-muted">
          <span className="inline-flex items-center gap-1.5 font-mono text-[12px]">
            <Code2 className="h-3.5 w-3.5 text-azure" aria-hidden="true" />
            Built with React + Vite
          </span>
          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-azure"
              onClick={() => trackClick('footer:email')}
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {contact.email}
            </a>
          )}
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 rounded-md border border-line-soft bg-base px-2.5 py-1 text-text transition-colors hover:border-azure hover:text-azure"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            Top
          </a>
          <span>
            © {year} {site.name || hero.name}
          </span>
        </div>
      </div>
    </footer>
  );
}
