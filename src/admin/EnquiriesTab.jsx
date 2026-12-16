import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { Card, Empty, Status } from './ui';

const FILTERS = [
  ['all', 'All'],
  ['new', 'New'],
  ['read', 'Read'],
  ['replied', 'Replied'],
];

const STATUS_INK = { new: '#E0A458', read: '#5B8DEF', replied: '#3FBF9A' };

function when(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  const mins = Math.round((Date.now() - date.getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  if (mins < 10080) return `${Math.round(mins / 1440)}d ago`;
  return date.toLocaleDateString();
}

/** One submission from the contact form. */
function Enquiry({ item, onStatus, onDelete, busy }) {
  const [open, setOpen] = useState(item.status === 'new');

  const reply = `mailto:${item.email}?subject=${encodeURIComponent(
    `Re: your enquiry${item.scope ? ` — ${item.scope}` : ''}`,
  )}&body=${encodeURIComponent(`Hi ${item.name.split(' ')[0]},\n\n`)}`;

  return (
    <li
      className="rounded-lg border bg-surface transition-colors"
      style={{ borderColor: item.status === 'new' ? `${STATUS_INK.new}66` : '#2B3547' }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="pressable flex w-full items-start gap-3 p-4 text-left"
      >
        <span
          className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
          style={{ background: STATUS_INK[item.status] || STATUS_INK.read }}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-display text-step-0 font-semibold text-text">{item.name}</span>
            {item.company && <span className="text-step--1 text-muted">{item.company}</span>}
            <span className="ml-auto shrink-0 text-step--1 text-muted">{when(item.createdAt)}</span>
          </span>
          {/* The full message is shown below once open, so the preview would repeat it. */}
          {!open && <span className="mt-1 block truncate text-step--1 text-muted">{item.detail}</span>}
        </span>
      </button>

      {open && (
        <div className="border-t border-line-soft p-4">
          <dl className="mb-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <div>
              <dt className="text-step--1 text-muted">Email</dt>
              <dd>
                <a href={`mailto:${item.email}`} className="break-all text-step--1 text-azure hover:underline">
                  {item.email || '—'}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-step--1 text-muted">Scope</dt>
              <dd className="text-step--1 text-text">{item.scope || '—'}</dd>
            </div>
            <div>
              <dt className="text-step--1 text-muted">Budget</dt>
              <dd className="text-step--1 text-text">{item.budget || '—'}</dd>
            </div>
            <div>
              <dt className="text-step--1 text-muted">Received</dt>
              <dd className="text-step--1 text-text">
                {item.createdAt ? new Date(item.createdAt).toLocaleString() : '—'}
              </dd>
            </div>
          </dl>

          <p className="whitespace-pre-wrap rounded-md border border-line-soft bg-base p-3 text-step-0 text-text">
            {item.detail}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {item.email && (
              <a href={reply} className="btn btn-primary py-2" onClick={() => onStatus(item.id, 'replied')}>
                Reply by email
              </a>
            )}
            {item.status !== 'read' && (
              <button type="button" className="btn btn-ghost py-2" disabled={busy} onClick={() => onStatus(item.id, 'read')}>
                Mark as read
              </button>
            )}
            {item.status !== 'replied' && (
              <button
                type="button"
                className="btn btn-ghost py-2"
                disabled={busy}
                onClick={() => onStatus(item.id, 'replied')}
              >
                Mark as replied
              </button>
            )}
            <button
              type="button"
              className="btn btn-quiet ml-auto py-2"
              disabled={busy}
              onClick={() => onDelete(item)}
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function EnquiriesTab({ onCount }) {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () =>
    api
      .listEnquiries()
      .then((result) => {
        setData(result);
        onCount?.(result.counts.new);
      })
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
    const timer = setInterval(load, 60000); // a new message should appear without a refresh
    return () => clearInterval(timer);
  }, []);

  const setStatus = async (id, status) => {
    setBusy(true);
    try {
      await api.setEnquiryStatus(id, status);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete the enquiry from ${item.name}? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await api.deleteEnquiry(item.id);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const shown = useMemo(() => {
    if (!data) return [];
    return filter === 'all' ? data.enquiries : data.enquiries.filter((e) => e.status === filter);
  }, [data, filter]);

  if (error) {
    return <p className="rounded-md border border-rose/40 bg-rose/10 px-4 py-3 text-rose">{error}</p>;
  }
  if (!data) return <Empty>Loading enquiries</Empty>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map(([value, label]) => {
            const count =
              value === 'all' ? data.enquiries.length : data.enquiries.filter((e) => e.status === value).length;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={filter === value}
                className={`pressable rounded-md border px-3 py-1.5 text-step--1 font-medium ${
                  filter === value ? 'border-brass bg-brass/10 text-brass' : 'border-line bg-surface text-muted'
                }`}
              >
                {label} <span className="tabular">{count}</span>
              </button>
            );
          })}
        </div>
        <p className="flex items-center gap-2 text-step--1 text-muted">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: data.storage === 'mongodb' ? '#3FBF9A' : '#E0A458' }}
          />
          {data.storage === 'mongodb' ? 'Stored in MongoDB' : 'Stored in data/enquiries.json'}
        </p>
      </div>

      <Card title={`Enquiries${data.counts.new ? ` · ${data.counts.new} new` : ''}`}>
        {shown.length === 0 ? (
          <Empty>
            {data.enquiries.length === 0
              ? 'Nothing yet. Messages sent from the contact form land here.'
              : `No ${filter} enquiries.`}
          </Empty>
        ) : (
          <ul className="space-y-2">
            {shown.map((item) => (
              <Enquiry key={item.id} item={item} onStatus={setStatus} onDelete={remove} busy={busy} />
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
