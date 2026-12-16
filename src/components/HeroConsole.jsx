import { useRef, useState } from 'react';
import { Braces, Check, Copy, Play, Terminal } from 'lucide-react';
import { trackClick } from '../lib/analytics';

const QUICK_COMMANDS = ['whoami', 'stack', 'projects', 'contact', 'clear'];

/**
 * Interactive developer workbench card inside the Hero: combines a real
 * studio workspace visual with an interactive terminal + JSON inspector.
 */
export default function HeroConsole({ hero, projects = [], contact = {} }) {
  const [tab, setTab] = useState('terminal'); // 'terminal' | 'profile'
  const [input, setInput] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);
  const inputRef = useRef(null);

  const [history, setHistory] = useState([
    {
      cmd: 'whoami',
      output: [
        `${hero.name || 'Sufian Ahmed'} — ${hero.role || 'MERN Developer'}`,
        `${contact.location || 'Pakistan · remote friendly'}`,
        `Status: ${hero.greeting || 'Available for work'}`,
      ],
    },
    {
      cmd: 'stack --primary',
      output: ['MongoDB · Express · React · Node.js · Tailwind CSS · Vite'],
    },
  ]);

  const runCommand = (rawCmd) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;
    trackClick(`terminal:${cmd}`);

    if (cmd === 'clear') {
      setHistory([]);
      setInput('');
      return;
    }

    let output;
    if (cmd === 'help') {
      output = ['Available commands: whoami, stack, projects, contact, clear'];
    } else if (cmd === 'whoami') {
      output = [
        `${hero.name || 'Sufian Ahmed'} — ${hero.role || 'MERN Developer'}`,
        `${contact.availability || 'Open to full-time roles and freelance projects'}`,
      ];
    } else if (cmd.startsWith('stack')) {
      output = (hero.marquee || ['React', 'Node.js', 'Express', 'MongoDB']).join('  ·  ').split('\n');
    } else if (cmd === 'projects') {
      output =
        projects.length > 0
          ? projects.map((p, idx) => `0${idx + 1}. ${p.title} (${p.year || '2025'}) → ${p.url || 'in progress'}`)
          : ['No published projects yet.'];
    } else if (cmd === 'contact') {
      output = [
        `email: ${contact.email || 'sufianahmedch22@gmail.com'}`,
        `whatsapp: ${contact.whatsapp || '+923424839629'}`,
      ];
    } else {
      output = [`command not found: ${cmd}. Try "help", "stack", "projects", or "contact".`];
    }

    setHistory((prev) => [...prev.slice(-4), { cmd: rawCmd.trim(), output }]);
    setInput('');
  };

  const profileJson = JSON.stringify(
    {
      developer: hero.name || 'Sufian Ahmed',
      role: hero.role || 'MERN Developer',
      focus: ['Full-Stack Web Apps', 'Fast React UIs', 'REST APIs'],
      stack: (hero.marquee || []).slice(0, 6),
      shippedProjects: projects.length,
      available: true,
    },
    null,
    2,
  );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(profileJson);
      setCopiedJson(true);
      trackClick('hero:copy-json');
      setTimeout(() => setCopiedJson(false), 1600);
    } catch {
      /* ignore clipboard failures */
    }
  };

  return (
    <div className="panel overflow-hidden border-line bg-surface/95 shadow-lift">
      {/* Studio Workspace Banner Image */}
      <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-raised">
        <img
          src={hero.image || '/images/dev-workspace.jpg'}
          alt={hero.imageAlt || 'Software developer dark workstation with code monitor and warm studio lighting'}
          className="h-full w-full object-cover object-center transition-transform duration-700 ease-snap hover:scale-[1.03]"
          loading="eager"
          decoding="async"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-surface via-surface/35 to-transparent"
        />

        {/* Top Window Chrome Overlay */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between border-b border-white/10 bg-base/75 px-3.5 py-2 backdrop-blur-md">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-brass/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-jade/85" />
            <span className="ml-2 font-mono text-[11px] text-muted">sufian@dev:~/portfolio</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded border border-jade/30 bg-jade/10 px-2 py-0.5 font-mono text-[10px] font-medium text-jade">
            <span className="h-1.5 w-1.5 rounded-full bg-jade" />
            branch: main
          </span>
        </div>

        {/* Bottom Caption Overlay */}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-4 pb-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-azure">Engineering Studio</p>
            <p className="font-display text-step-0 font-semibold text-text">
              MongoDB · Express · React · Node
            </p>
          </div>
          <span className="rounded-md border border-azure/30 bg-base/85 px-2.5 py-1 font-mono text-[11px] text-azure backdrop-blur">
            {projects.length} live builds
          </span>
        </div>
      </div>

      {/* Mode Switcher Bar */}
      <div className="flex items-center justify-between border-b border-line bg-base/70 px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTab('terminal')}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
              tab === 'terminal' ? 'bg-raised text-azure shadow-[0_1px_0_0_rgba(255,255,255,0.08)_inset]' : 'text-muted hover:text-text'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            terminal
          </button>
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
              tab === 'profile' ? 'bg-raised text-violet shadow-[0_1px_0_0_rgba(255,255,255,0.08)_inset]' : 'text-muted hover:text-text'
            }`}
          >
            <Braces className="h-3.5 w-3.5" />
            developer.json
          </button>
        </div>

        {tab === 'profile' ? (
          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center gap-1 rounded px-2 py-1 font-mono text-[11px] text-muted transition-colors hover:text-text"
          >
            {copiedJson ? <Check className="h-3 w-3 text-jade" /> : <Copy className="h-3 w-3" />}
            {copiedJson ? 'copied' : 'copy'}
          </button>
        ) : (
          <span className="font-mono text-[11px] text-muted">interactive shell</span>
        )}
      </div>

      {/* Interactive Panel Body */}
      {tab === 'terminal' ? (
        <div
          className="cursor-text bg-base/60 p-4 font-mono text-[12px] leading-relaxed"
          onClick={() => inputRef.current?.focus()}
        >
          <div className="max-h-44 space-y-2.5 overflow-y-auto pr-1">
            {history.length === 0 && (
              <p className="text-muted/80">Shell cleared. Type &quot;help&quot; or click a quick command below.</p>
            )}
            {history.map((entry, idx) => (
              <div key={`${entry.cmd}-${idx}`}>
                <div className="flex items-center gap-2 text-text">
                  <span className="text-jade">$</span>
                  <span>{entry.cmd}</span>
                </div>
                <div className="mt-0.5 space-y-0.5 pl-4 text-muted">
                  {entry.output.map((line, lineIdx) => (
                    <p key={lineIdx} className="break-words">
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCommand(input);
            }}
            className="mt-3 flex items-center gap-2 border-t border-line-soft pt-3"
          >
            <span className="text-azure">$</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='type "help", "projects", "stack"…'
              aria-label="Interactive developer terminal input"
              className="w-full bg-transparent text-text placeholder:text-muted/60 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded border border-line bg-raised px-2 py-0.5 text-[11px] text-muted transition-colors hover:border-azure hover:text-azure"
            >
              <Play className="h-2.5 w-2.5" />
              run
            </button>
          </form>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  runCommand(cmd);
                }}
                className="rounded border border-line-soft bg-surface px-2 py-0.5 text-[11px] text-muted transition-colors hover:border-azure/60 hover:text-azure"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <pre className="max-h-64 overflow-x-auto bg-base/55 p-4 font-mono text-[12px] leading-relaxed text-muted">
          <code>{profileJson}</code>
        </pre>
      )}
    </div>
  );
}
