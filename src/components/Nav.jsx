import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Code2,
  Command,
  Cpu,
  FolderGit2,
  Mail,
  Menu,
  Terminal,
  User,
  X,
} from 'lucide-react';
import { useActiveSection } from '../lib/hooks';
import { trackClick } from '../lib/analytics';

const SECTIONS = [
  ['work', 'Work', FolderGit2],
  ['about', 'About', User],
  ['skills', 'Skills', Cpu],
  ['contact', 'Contact', Mail],
];

export default function Nav({ name, onOpenCommand, preview = false }) {
  const [stuck, setStuck] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(SECTIONS.map(([id]) => id));

  useEffect(() => {
    if (preview) return undefined;
    const onScroll = () => setStuck(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [preview]);

  return (
    <header
      className={`${preview ? 'relative' : 'fixed inset-x-0 top-0'} z-50 transition-all duration-300 ${
        stuck || preview
          ? 'border-b border-line bg-base/85 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 md:px-8">
        <a
          href="#top"
          className="group inline-flex items-center gap-2.5 font-display text-step-0 font-bold tracking-tight text-text"
          onClick={() => trackClick('nav:home')}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-azure/40 bg-gradient-to-br from-azure/20 to-violet/20 text-azure shadow-[0_0_16px_-4px_rgba(56,189,248,0.45)] transition-all group-hover:border-azure/80">
            <Terminal className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>
            {name}
            <span className="text-shine">.dev</span>
          </span>
        </a>

        <ul className="hidden shrink-0 items-center gap-1 md:flex">
          {SECTIONS.map(([id, label, Icon]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={() => trackClick(`nav:${id}`)}
                aria-current={active === id ? 'true' : undefined}
                className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-step--1 font-medium transition-colors lg:px-3 ${
                  active === id ? 'bg-raised/90 text-text shadow-[0_1px_0_0_rgba(255,255,255,0.08)_inset]' : 'text-muted hover:text-text'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${active === id ? 'text-azure' : 'text-muted'}`} aria-hidden="true" />
                {label}
                {active === id && (
                  <span className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-gradient-to-r from-azure to-violet" />
                )}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden shrink-0 items-center gap-2 md:flex lg:gap-2.5">
          {onOpenCommand && (
            <button
              type="button"
              onClick={() => {
                trackClick('nav:command');
                onOpenCommand();
              }}
              className="pressable inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-line bg-surface/90 px-2.5 py-1.5 font-mono text-[12px] text-muted shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset] transition-colors hover:border-azure/60 hover:text-text"
              aria-label="Open command palette (Ctrl+K)"
            >
              <Command className="h-3.5 w-3.5 shrink-0 text-azure" aria-hidden="true" />
              <span className="hidden lg:inline">Quick jump</span>
              <kbd className="rounded border border-line-soft bg-base px-1.5 py-0.5 text-[10px] text-muted">⌘K</kbd>
            </button>
          )}
          <a href="#contact" className="btn btn-primary whitespace-nowrap py-2" onClick={() => trackClick('nav:hire')}>
            <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Hire me
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <button
          type="button"
          className="btn btn-ghost px-3 py-2 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>{open ? 'Close' : 'Menu'}</span>
        </button>
      </nav>

      {/* Kept in the DOM so it can animate both ways; `invisible` takes the links
          out of the tab order while it is closed. */}
      <div
        className={`overflow-hidden border-t bg-base transition-all duration-300 ease-snap md:hidden ${
          open ? 'max-h-96 border-line opacity-100' : 'max-h-0 border-transparent opacity-0 invisible'
        }`}
      >
        <ul id="mobile-nav" className="px-5 pb-3">
          {SECTIONS.map(([id, label, Icon]) => (
            <li key={id} className="border-b border-line-soft last:border-0">
              <a
                href={`#${id}`}
                className="flex items-center gap-3 py-3 font-display text-step-1 font-semibold text-text"
                onClick={() => {
                  setOpen(false);
                  trackClick(`nav-mobile:${id}`);
                }}
              >
                <Icon className="h-4 w-4 text-azure" aria-hidden="true" />
                {label}
              </a>
            </li>
          ))}
          <li className="pt-3">
            <a
              href="#contact"
              className="btn btn-primary w-full justify-center"
              onClick={() => {
                setOpen(false);
                trackClick('nav-mobile:hire');
              }}
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
              Hire me
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}
