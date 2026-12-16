/** Shared pieces so every tab in the panel looks the same. */
export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-step--1 text-muted">{hint}</span>}
    </label>
  );
}

export function Input(props) {
  return <input {...props} className={`field ${props.className || ''}`} />;
}

export function Textarea(props) {
  return <textarea {...props} className={`field resize-y ${props.className || ''}`} />;
}

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={`panel ${className}`}>
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h3 className="font-display text-step-1 font-semibold text-text">{title}</h3>
          {action}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

/** Status is never colour alone — the word is always there too. */
export function Status({ status }) {
  const map = {
    pass: { ink: '#3FBF9A', text: 'Pass' },
    warn: { ink: '#E0A458', text: 'Fix soon' },
    fail: { ink: '#F2748B', text: 'Fix now' },
  };
  const chip = map[status] || map.warn;
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 rounded border px-2 py-0.5 text-step--1 font-medium"
      style={{ borderColor: `${chip.ink}55`, background: `${chip.ink}14`, color: chip.ink }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: chip.ink }} />
      {chip.text}
    </span>
  );
}

export function Empty({ children }) {
  return <p className="py-10 text-center text-step-0 text-muted">{children}</p>;
}

export function Alert({ children, tone = 'error' }) {
  const ink = tone === 'error' ? '#F2748B' : '#E0A458';
  return (
    <p
      className="rounded-md border px-4 py-2.5 text-step--1"
      style={{ borderColor: `${ink}55`, background: `${ink}12`, color: ink }}
    >
      {children}
    </p>
  );
}
