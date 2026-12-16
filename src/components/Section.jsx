import { useReveal } from '../lib/hooks';

/**
 * Section shell. Carries an optional Lucide icon badge + monospace kicker
 * alongside the heading and live aside status.
 */
export default function Section({ id, heading, kicker, icon: Icon, aside, children, className = '' }) {
  const ref = useReveal();

  return (
    <section id={id} ref={ref} className={`reveal relative z-10 scroll-mt-24 py-16 md:py-24 ${className}`}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line pb-5">
          <div>
            {(kicker || Icon) && (
              <p className="mb-2 inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-azure">
                {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
                {kicker}
              </p>
            )}
            <h2 className="text-shine font-display text-step-3 font-bold tracking-tightest">{heading}</h2>
          </div>
          {aside && (
            <p className="inline-flex items-center gap-2 rounded-full border border-line-soft bg-surface px-3 py-1 font-mono text-[12px] text-muted">
              {aside}
            </p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
