import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Code2,
  Copy,
  FolderGit2,
  Mail,
  MapPin,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useReducedMotion } from '../lib/hooks';
import { trackClick } from '../lib/analytics';
import { GitHubIcon, LinkedInIcon, TechIcon } from './DevIcons';
import HeroConsole from './HeroConsole';

/**
 * Variable-grotesque interactive headline. Each glyph responds smoothly to the
 * pointer while lighting the background grid (--mx / --my).
 */
function LiveType({ text }) {
  const wrapRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || reduced || !window.matchMedia('(pointer: fine)').matches) return undefined;

    const letters = [...wrap.querySelectorAll('[data-letter]')];
    let frame = 0;
    let pointer = null;

    const paint = () => {
      frame = 0;
      const root = document.documentElement;
      if (pointer) {
        root.style.setProperty('--mx', `${pointer.x}px`);
        root.style.setProperty('--my', `${pointer.y}px`);
      }
      letters.forEach((letter) => {
        if (!pointer) {
          letter.style.fontVariationSettings = `'wght' 700, 'wdth' 100`;
          return;
        }
        const box = letter.getBoundingClientRect();
        const dx = pointer.x - (box.left + box.width / 2);
        const dy = pointer.y - (box.top + box.height / 2);
        const pull = Math.max(0, 1 - Math.hypot(dx, dy) / 280);
        const eased = pull * pull;
        letter.style.fontVariationSettings = `'wght' ${Math.round(700 + eased * 200)}, 'wdth' ${Math.round(
          100 - eased * 30,
        )}`;
      });
    };

    const onMove = (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      pointer = null;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
    };
  }, [reduced, text]);

  return (
    <h1
      ref={wrapRef}
      className="font-display text-step-5 font-bold tracking-tightest text-text"
      aria-label={text}
    >
      {text.split(' ').map((word, wordIndex) => (
        <span key={`${word}-${wordIndex}`} className="mr-[0.14em] inline-block whitespace-nowrap">
          {[...word].map((char, charIndex) => (
            <span
              key={`${char}-${charIndex}`}
              data-letter
              aria-hidden="true"
              className="inline-block"
              style={{
                fontVariationSettings: "'wght' 700, 'wdth' 100",
                transition: 'font-variation-settings 140ms linear',
              }}
            >
              {char}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

/** Interactive tech capability strip with crisp SVG brand icons. */
function TechRail({ items }) {
  if (!items?.length) return null;
  return (
    <div className="rounded-xl border border-line bg-surface/70 px-4 py-3.5 shadow-panel backdrop-blur-md">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-azure">
          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
          Core stack
        </span>
        <ul className="flex flex-wrap items-center gap-2">
          {items.map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-2 rounded-lg border border-line-soft bg-base/85 px-2.5 py-1 text-step--1 font-medium text-text shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset] transition-all hover:border-azure/60 hover:shadow-[0_0_18px_-6px_rgba(56,189,248,0.4)]"
            >
              <TechIcon name={item} className="h-3.5 w-3.5 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function getPakistanTime() {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Karachi',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return 'UTC+5';
  }
}

export default function Hero({ hero, contact, projects = [] }) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [localTime, setLocalTime] = useState(() => getPakistanTime());

  useEffect(() => {
    const timer = setInterval(() => setLocalTime(getPakistanTime()), 30000);
    return () => clearInterval(timer);
  }, []);

  const copyEmail = async () => {
    if (!contact?.email) return;
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopiedEmail(true);
      trackClick('hero:copy-email');
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      /* ignore clipboard failures */
    }
  };

  const socialLinks = (contact?.links || []).filter((l) => l.url);

  return (
    <section id="top" className="relative z-10 pt-24 md:pt-32">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.95fr] lg:gap-12">
          {/* Left column: Identity, headline, CTAs, highlights */}
          <div>
            <div className="mb-6 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-jade/40 bg-jade/10 px-3.5 py-1.5 text-step--1 font-medium text-text shadow-[0_0_20px_-8px_rgba(52,211,153,0.5)]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-jade opacity-75 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-jade" />
                </span>
                {hero.greeting}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/80 px-3 py-1.5 font-mono text-[12px] text-muted shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset]">
                <Clock className="h-3.5 w-3.5 text-azure" aria-hidden="true" />
                <span>PKT · {localTime}</span>
              </span>
            </div>

            <LiveType text={hero.name || 'Sufian Ahmed'} />

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-lg border border-azure/45 bg-gradient-to-r from-azure/15 to-violet/15 px-3.5 py-1.5 font-display text-step-0 font-semibold text-azure shadow-[0_0_22px_-8px_rgba(56,189,248,0.45)]">
                <Code2 className="h-4 w-4" aria-hidden="true" />
                {hero.role}
              </span>
              {contact?.location && (
                <span className="inline-flex items-center gap-1.5 text-step--1 text-muted">
                  <MapPin className="h-3.5 w-3.5 text-violet" aria-hidden="true" />
                  {contact.location}
                </span>
              )}
            </div>

            <p className="mt-5 max-w-[54ch] text-step-1 leading-relaxed text-muted">{hero.tagline}</p>

            {/* Action buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#contact" className="btn btn-primary" onClick={() => trackClick('hero:hire')}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {hero.ctaPrimary}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href="#work" className="btn btn-ghost" onClick={() => trackClick('hero:work')}>
                <FolderGit2 className="h-4 w-4 text-azure" aria-hidden="true" />
                {hero.ctaSecondary}
              </a>

              {contact?.email && (
                <button
                  type="button"
                  onClick={copyEmail}
                  className="btn btn-quiet border border-line bg-surface/75 px-3.5 py-2.5 text-muted hover:border-azure/60 hover:text-text"
                  title={`Copy ${contact.email}`}
                >
                  {copiedEmail ? (
                    <Check className="h-4 w-4 text-jade" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 text-azure" aria-hidden="true" />
                  )}
                  <span className="font-mono text-[12px]">
                    {copiedEmail ? 'Email copied!' : contact.email}
                  </span>
                </button>
              )}
            </div>

            {/* Quick developer highlights + optional social links */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line-soft pt-6 text-step--1 text-muted">
              <div className="flex items-center gap-2">
                <span className="font-display text-step-1 font-bold tabular text-text">
                  {projects.length || 2}+
                </span>
                <span>Shipped apps</span>
              </div>
              <span className="h-4 w-px bg-line" aria-hidden="true" />
              <div className="flex items-center gap-2">
                <span className="text-shine font-display text-step-1 font-bold">MERN</span>
                <span>End-to-end architecture</span>
              </div>
              <span className="h-4 w-px bg-line" aria-hidden="true" />
              <div className="flex items-center gap-2">
                <span className="font-display text-step-1 font-bold text-jade">&lt; 24h</span>
                <span>Response time</span>
              </div>

              {socialLinks.length > 0 && (
                <div className="flex items-center gap-2 sm:ml-auto">
                  {socialLinks.map((link) => {
                    const lower = (link.label || '').toLowerCase();
                    const Icon = lower.includes('git') ? GitHubIcon : lower.includes('link') ? LinkedInIcon : Mail;
                    return (
                      <a
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        aria-label={link.label}
                        className="rounded-lg border border-line bg-surface p-2 text-muted transition-colors hover:border-azure hover:text-azure"
                        onClick={() => trackClick(`hero:social:${lower}`)}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right column: Studio image + Interactive Developer Console */}
          <div>
            <HeroConsole hero={hero} projects={projects} contact={contact} />
          </div>
        </div>

        <div className="mt-12 md:mt-14">
          <TechRail items={hero.marquee} />
        </div>
      </div>
    </section>
  );
}
