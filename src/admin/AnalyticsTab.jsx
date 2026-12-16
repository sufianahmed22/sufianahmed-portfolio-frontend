import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import TrafficChart from './TrafficChart';
import { Card, Empty } from './ui';

const RANGES = [
  [7, '7 days'],
  [30, '30 days'],
  [90, '90 days'],
];

function Stat({ label, value, note }) {
  return (
    <div className="border border-line bg-surface p-4">
      <p className="font-display text-step--1 font-medium text-muted">{label}</p>
      <p className="mt-1 font-display text-step-3 font-semibold leading-none">{value}</p>
      {note && <p className="mt-1 text-step--1 text-muted">{note}</p>}
    </div>
  );
}

/** Ranked list with the bar behind the label, so the row is readable at a glance. */
function Ranked({ title, items, ink = '#2D5BFF', empty }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <Card title={title}>
      {items.length === 0 ? (
        <Empty>{empty}</Empty>
      ) : (
        <ul className="space-y-1.5">
          {items.map((item) => (
            <li key={item.name} className="relative border border-line">
              <span
                className="absolute inset-y-0 left-0"
                style={{ width: `${(item.value / max) * 100}%`, background: ink, opacity: 0.22 }}
              />
              <span className="relative flex items-center justify-between gap-3 px-3 py-1.5">
                <span className="truncate text-step--1 font-semibold">{item.name}</span>
                <span className="shrink-0 font-display text-step--1 font-semibold">{item.value}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function AnalyticsTab() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (range) => {
    setLoading(true);
    api
      .analytics(range)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(days);
    const timer = setInterval(() => load(days), 60000); // keep the live count fresh
    return () => clearInterval(timer);
  }, [days]);

  if (error) return <p className="border border-line bg-brass px-4 py-3 font-semibold text-text">{error}</p>;
  if (loading && !data) return <Empty>Loading traffic</Empty>;

  const t = data.totals;
  const mins = Math.floor(t.avgSeconds / 60);
  const secs = t.avgSeconds % 60;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {RANGES.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setDays(value)}
              className={`border border-line px-3 py-1.5 font-display text-step--1 font-semibold ${
                days === value ? 'bg-raised text-text' : 'bg-surface'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="flex items-center gap-2 border border-line bg-jade/15 px-3 py-1.5 font-display text-step--1 font-semibold">
          <span className="h-1.5 w-1.5 rounded-full bg-jade" />
          {data.live} reading right now
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat
          label="Views"
          value={t.views}
          note={t.changePct == null ? 'No earlier period to compare' : `${t.changePct >= 0 ? '+' : ''}${t.changePct}% vs the period before`}
        />
        <Stat label="Visitors" value={t.visitors} />
        <Stat label="Sessions" value={t.sessions} />
        <Stat label="Single-page visits" value={`${t.bounceRate}%`} note="Left without opening anything" />
        <Stat label="Time on page" value={t.avgSeconds ? `${mins}m ${secs}s` : '—'} />
      </div>

      <Card title={`Views and visitors · last ${days} days`}>
        <TrafficChart data={data.byDay} />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Ranked title="Where visitors came from" items={data.referrers} empty="No referrers recorded yet." />
        <Ranked
          title="What they clicked"
          items={data.clicks}
          ink="#FF3D7F"
          empty="No clicks recorded yet. Buttons and links report back here."
        />
        <Ranked title="Devices" items={data.devices} ink="#2BD9A8" empty="No device data yet." />
        <Ranked title="Browsers" items={data.browsers} ink="#FFD23F" empty="No browser data yet." />
      </div>

      <Card title="Housekeeping">
        <p className="text-step--1 text-muted">
          Visits are counted on your own server with no cookies and no third-party script, so nothing slows the site down
          and there is no consent banner to add.
        </p>
        <p className="mt-3 flex items-center gap-2 text-step--1 text-muted">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: data.storage === 'mongodb' ? '#3FBF9A' : '#E0A458' }}
          />
          {data.storage === 'mongodb'
            ? 'Stored in MongoDB.'
            : 'Stored in data/analytics.json. Set MONGODB_URI in the backend .env to use MongoDB instead.'}
        </p>
        <button
          type="button"
          className="btn btn-ghost mt-4 px-4 py-2"
          onClick={async () => {
            if (!window.confirm('Delete every recorded visit? This cannot be undone.')) return;
            await api.clearAnalytics();
            load(days);
          }}
        >
          Delete all traffic data
        </button>
      </Card>
    </div>
  );
}
