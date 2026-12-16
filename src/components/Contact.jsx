import { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  Sparkles,
} from 'lucide-react';
import Section from './Section';
import { trackClick } from '../lib/analytics';
import { api } from '../lib/api';
import { GitHubIcon, LinkedInIcon } from './DevIcons';

const SCOPE_PRESETS = ['Full-stack MVP', 'React Frontend', 'REST API / Backend', 'Full-time Role'];
const BUDGET_PRESETS = ['$500 – $1k', '$1k – $3k', '$3k+', 'Monthly'];

/**
 * Interactive enquiry composer: lets visitors pick scope & budget presets,
 * open Email or WhatsApp directly, or send the form straight to the admin
 * panel without leaving the page.
 */
export default function Contact({ contact }) {
  const [form, setForm] = useState({ name: '', email: '', company: '', budget: '', scope: '', detail: '' });
  const [touched, setTouched] = useState(false);
  // idle -> sending -> sent, or error if the API could not be reached
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [trap, setTrap] = useState(''); // honeypot, never shown to a person

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const ready = form.name.trim() && form.detail.trim() && emailOk;

  const subject = `Project enquiry from ${form.name || 'a visitor'}`;
  const bodyLines = [
    `Name: ${form.name}`,
    form.email && `Email: ${form.email}`,
    form.company && `Company: ${form.company}`,
    form.scope && `Scope: ${form.scope}`,
    form.budget && `Budget: ${form.budget}`,
    '',
    form.detail,
  ].filter(Boolean);

  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
  const whatsapp = `https://wa.me/${(contact.whatsapp || '').replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    `Hi Sufian — ${form.scope ? `[${form.scope}] ` : ''}${form.detail || 'I have a project in mind.'}${
      form.name ? ` (${form.name})` : ''
    }`,
  )}`;

  const onSubmit = async (event) => {
    event.preventDefault();
    setTouched(true);
    setError('');
    if (!ready || status === 'sending') return;

    setStatus('sending');
    try {
      await api.sendEnquiry({ ...form, website: trap });
      trackClick('contact:enquiry-sent');
      setStatus('sent');
    } catch (err) {
      // The message is not lost: the mail fallback below is still offered.
      setStatus('error');
      setError(err.message);
    }
  };

  const startOver = () => {
    setForm({ name: '', email: '', company: '', budget: '', scope: '', detail: '' });
    setTouched(false);
    setStatus('idle');
    setError('');
  };

  return (
    <Section id="contact" kicker="Get in touch" icon={Mail} heading={contact.heading} aside={contact.availability}>
      <div className="grid gap-10 lg:grid-cols-[0.95fr_1.15fr] lg:gap-14">
        <div>
          <p className="text-step-1 leading-relaxed text-muted">{contact.blurb}</p>

          <dl className="panel mt-8 divide-y divide-line-soft">
            <div className="flex items-start justify-between gap-4 p-5">
              <div className="min-w-0">
                <dt className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-azure">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Email
                </dt>
                <dd>
                  <a
                    href={`mailto:${contact.email}`}
                    className="mt-1 block break-all font-display text-step-1 font-semibold text-text transition-colors hover:text-azure"
                    onClick={() => trackClick('contact:email')}
                  >
                    {contact.email}
                  </a>
                </dd>
              </div>
              <a
                href={`mailto:${contact.email}`}
                onClick={() => trackClick('contact:email-open')}
                className="shrink-0 rounded-md border border-line-soft bg-base px-2.5 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-azure hover:text-azure"
                aria-label={`Send an email to ${contact.email}`}
              >
                <span className="inline-flex items-center gap-1">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  Open
                </span>
              </a>
            </div>

            <div className="flex items-start justify-between gap-4 p-5">
              <div>
                <dt className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-jade">
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  WhatsApp
                </dt>
                <dd>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-1 block font-display text-step-1 font-semibold tabular text-text transition-colors hover:text-jade"
                    onClick={() => trackClick('contact:whatsapp')}
                  >
                    {contact.whatsapp}
                  </a>
                </dd>
              </div>
              <a
                href={whatsapp}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackClick('contact:whatsapp-open')}
                className="shrink-0 rounded-md border border-line-soft bg-base px-2.5 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-jade hover:text-jade"
                aria-label={`Open WhatsApp chat with ${contact.whatsapp}`}
              >
                <span className="inline-flex items-center gap-1">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  Open
                </span>
              </a>
            </div>

            <div className="p-5">
              <dt className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-violet">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Location
              </dt>
              <dd className="mt-1 text-step-0 text-text">{contact.location}</dd>
            </div>
          </dl>

          {(contact.links || []).filter((l) => l.url).length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-3">
              {contact.links
                .filter((l) => l.url)
                .map((link) => {
                  const lower = (link.label || '').toLowerCase();
                  const Icon = lower.includes('git') ? GitHubIcon : lower.includes('link') ? LinkedInIcon : ArrowUpRight;
                  return (
                    <li key={link.label}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="btn btn-ghost py-2"
                        onClick={() => trackClick(`contact:${lower}`)}
                      >
                        <Icon className="h-4 w-4 text-azure" aria-hidden="true" />
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
            </ul>
          )}
        </div>

        <form onSubmit={onSubmit} className="panel p-6 md:p-7" noValidate>
          <div className="mb-5 flex items-center justify-between border-b border-line-soft pb-3.5">
            <span className="inline-flex items-center gap-2 font-display text-step-1 font-semibold text-text">
              <Sparkles className="h-4 w-4 text-azure" aria-hidden="true" />
              Start a conversation
            </span>
            <span className="font-mono text-[11px] text-jade">Reply &lt; 24h</span>
          </div>

          {status === 'sent' ? (
            <div className="py-6 text-center">
              <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-jade/40 bg-jade/10">
                <CheckCircle2 className="h-6 w-6 text-jade" aria-hidden="true" />
              </span>
              <p className="font-display text-step-1 font-semibold text-text">Your query has been submitted</p>
              <p className="mx-auto mt-2 max-w-[42ch] text-step-0 text-muted">
                Thanks{form.name ? `, ${form.name.split(' ')[0]}` : ''} — Sufian will contact you
                {form.email ? ' at ' : ''}
                {form.email && <span className="text-text">{form.email}</span>}, usually within a day.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-ghost"
                  onClick={() => trackClick('contact:whatsapp-after-send')}
                >
                  <MessageSquare className="h-4 w-4 text-jade" aria-hidden="true" />
                  Message on WhatsApp too
                </a>
                <button type="button" className="btn btn-quiet" onClick={startOver}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Send another
                </button>
              </div>
            </div>
          ) : (
          <>
          {/* Interactive scope selector */}
          <div className="mb-5">
            <span className="label">What do you need?</span>
            <div className="flex flex-wrap gap-2">
              {SCOPE_PRESETS.map((preset) => {
                const active = form.scope === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, scope: active ? '' : preset }))}
                    aria-pressed={active}
                    className={`pressable rounded-lg border px-2.5 py-1 text-step--1 font-medium ${
                      active
                        ? 'border-azure/70 bg-azure/15 text-azure shadow-[0_0_16px_-6px_rgba(56,189,248,0.45)]'
                        : 'border-line-soft bg-base text-muted hover:border-line hover:text-text'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="c-name">
                Your name
              </label>
              <input
                id="c-name"
                className="field"
                value={form.name}
                onChange={set('name')}
                autoComplete="name"
                placeholder="Jane Doe"
              />
              {touched && !form.name.trim() && (
                <p className="mt-1.5 text-step--1 text-rose">Add your name so I know who I am replying to.</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="c-email">
                Your email
              </label>
              <input
                id="c-email"
                type="email"
                className="field"
                value={form.email}
                onChange={set('email')}
                autoComplete="email"
                placeholder="you@company.com"
              />
              {touched && !emailOk && (
                <p className="mt-1.5 text-step--1 text-rose">
                  {form.email.trim() ? 'That address does not look right.' : 'Sufian needs an address to reply to.'}
                </p>
              )}
            </div>
            <div>
              <label className="label" htmlFor="c-company">
                Company <span className="text-muted">(optional)</span>
              </label>
              <input
                id="c-company"
                className="field"
                value={form.company}
                onChange={set('company')}
                autoComplete="organization"
                placeholder="Studio / Startup"
              />
            </div>
            <div>
              <label className="label" htmlFor="c-budget">
                Budget <span className="text-muted">(optional)</span>
              </label>
              <input
                id="c-budget"
                className="field"
                value={form.budget}
                onChange={set('budget')}
                placeholder="e.g. $1,500"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {BUDGET_PRESETS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, budget: b }))}
                    className={`rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                      form.budget === b
                        ? 'border-azure/60 bg-azure/15 text-azure'
                        : 'border-line-soft bg-base text-muted hover:text-text'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="c-detail">
                What are you building?
              </label>
              <textarea
                id="c-detail"
                rows={4}
                className="field resize-y"
                value={form.detail}
                onChange={set('detail')}
                placeholder="Share a quick summary, timeline, or link to what you have so far…"
              />
              {touched && !form.detail.trim() && (
                <p className="mt-1.5 text-step--1 text-rose">A sentence or two about the project is enough to start.</p>
              )}
            </div>
          </div>

          {/* Bots fill every field they find; people never see this one. */}
          <div aria-hidden="true" className="sr-only">
            <label htmlFor="c-website">Leave this empty</label>
            <input
              id="c-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={trap}
              onChange={(e) => setTrap(e.target.value)}
            />
          </div>

          {status === 'error' && (
            <div className="mt-5 rounded-md border border-rose/40 bg-rose/10 px-4 py-3 text-step--1 text-rose">
              <p>{error || 'The message could not be sent.'}</p>
              <a href={mailto} className="mt-1 inline-block underline hover:text-text">
                Send it by email instead
              </a>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
              {status === 'sending' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              {status === 'sending' ? 'Sending' : 'Send the enquiry'}
            </button>
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer noopener"
              className="btn btn-ghost"
              onClick={() => trackClick('contact:whatsapp-form')}
            >
              <MessageSquare className="h-4 w-4 text-jade" aria-hidden="true" />
              Send on WhatsApp
            </a>
          </div>
          <p className="mt-4 text-step--1 text-muted">
            Sent straight to Sufian — no third-party form service, and your details are not shared with anyone.
            Prefer to write it yourself? The WhatsApp button opens a pre-filled message.
          </p>
          </>
          )}
        </form>
      </div>
    </Section>
  );
}
