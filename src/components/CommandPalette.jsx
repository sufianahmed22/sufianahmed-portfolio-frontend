import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Command,
  Copy,
  CornerDownLeft,
  FolderGit2,
  Mail,
  MessageSquare,
  Search,
  Sparkles,
  Terminal,
  User,
  X,
} from 'lucide-react';
import { trackClick } from '../lib/analytics';

/**
 * Interactive keyboard command palette (⌘K / Ctrl+K). Gives visitors an
 * immediate developer-tool way to jump to sections, inspect live projects,
 * or copy contact details.
 */
export default function CommandPalette({ open, onClose, content }) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedKey, setCopiedKey] = useState('');
  const inputRef = useRef(null);

  const items = useMemo(() => {
    const sections = [
      { id: 'nav-work', group: 'Navigate', label: 'Work & Live Projects', hint: '#work', icon: FolderGit2, href: '#work' },
      { id: 'nav-about', group: 'Navigate', label: 'About & Engineering Approach', hint: '#about', icon: User, href: '#about' },
      { id: 'nav-skills', group: 'Navigate', label: 'Technical Stack & Skills', hint: '#skills', icon: Code2, href: '#skills' },
      { id: 'nav-contact', group: 'Navigate', label: 'Contact & Project Enquiry', hint: '#contact', icon: Mail, href: '#contact' },
    ];

    const projectItems = (content?.projects || []).map((project) => ({
      id: `proj-${project.id}`,
      group: 'Projects',
      label: project.title,
      hint: project.role || (project.tags || []).slice(0, 3).join(' · '),
      icon: Sparkles,
      external: project.url,
      fallbackHref: `#project-${project.id}`,
    }));

    const actions = [];
    if (content?.contact?.email) {
      actions.push({
        id: 'copy-email',
        group: 'Quick Actions',
        label: 'Copy email address',
        hint: content.contact.email,
        icon: Copy,
        copyValue: content.contact.email,
      });
    }
    if (content?.contact?.whatsapp) {
      actions.push({
        id: 'open-whatsapp',
        group: 'Quick Actions',
        label: 'Message on WhatsApp',
        hint: content.contact.whatsapp,
        icon: MessageSquare,
        external: `https://wa.me/${content.contact.whatsapp.replace(/[^\d]/g, '')}`,
      });
    }

    return [...sections, ...projectItems, ...actions];
  }, [content]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.hint && item.hint.toLowerCase().includes(q)) ||
        item.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setActiveIndex(0);
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (activeIndex >= filtered.length) setActiveIndex(0);
  }, [filtered.length, activeIndex]);

  if (!open) return null;

  const runItem = async (item) => {
    if (!item) return;
    trackClick(`cmd:${item.id}`);

    if (item.copyValue) {
      try {
        await navigator.clipboard.writeText(item.copyValue);
        setCopiedKey(item.id);
        setTimeout(() => {
          setCopiedKey('');
          onClose();
        }, 700);
      } catch {
        onClose();
      }
      return;
    }

    if (item.external) {
      window.open(item.external, '_blank', 'noopener,noreferrer');
      onClose();
      return;
    }

    const targetId = (item.href || item.fallbackHref || '').replace(/^#/, '');
    const el = targetId ? document.getElementById(targetId) : null;
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    onClose();
  };

  const onInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      runItem(filtered[activeIndex]);
    }
  };

  const groups = filtered.reduce((acc, item) => {
    acc[item.group] = acc[item.group] || [];
    acc[item.group].push(item);
    return acc;
  }, {});

  let flatCursor = -1;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-line bg-surface shadow-lift animate-rise-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-azure" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder="Jump to section, open a project, or copy email…"
            className="w-full bg-transparent text-step-0 text-text placeholder:text-muted/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-line-soft bg-raised p-1 text-muted transition-colors hover:text-text"
            aria-label="Close command palette"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center text-muted">
              <Terminal className="h-5 w-5 text-azure/80" />
              <p className="text-step--1">No matching commands for “{query}”</p>
            </div>
          ) : (
            Object.entries(groups).map(([groupName, groupItems]) => (
              <div key={groupName} className="mb-2 last:mb-0">
                <p className="px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted/80">
                  {groupName}
                </p>
                <ul>
                  {groupItems.map((item) => {
                    flatCursor += 1;
                    const idx = flatCursor;
                    const Icon = copiedKey === item.id ? Check : item.icon;
                    const active = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => runItem(item)}
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                            active ? 'bg-raised text-text' : 'text-muted hover:bg-raised/60 hover:text-text'
                          }`}
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${
                              active
                                ? 'border-azure/50 bg-azure/15 text-azure'
                                : 'border-line-soft bg-base text-muted'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-step--1 font-medium text-text">
                              {copiedKey === item.id ? 'Copied to clipboard' : item.label}
                            </span>
                            {item.hint && (
                              <span className="block truncate font-mono text-[11px] text-muted">{item.hint}</span>
                            )}
                          </span>
                          {item.external ? (
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted" />
                          ) : active ? (
                            <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-azure" />
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-base/60 px-4 py-2 font-mono text-[11px] text-muted">
          <span className="flex items-center gap-1.5">
            <Command className="h-3 w-3 text-azure" />
            <span>Quick Switcher</span>
          </span>
          <span className="hidden sm:inline">↑↓ navigate · ↵ select · esc close</span>
        </div>
      </div>
    </div>
  );
}
