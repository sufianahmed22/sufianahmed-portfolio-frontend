import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Card, Empty, Status } from './ui';

/** Score ring: one number, read at a glance, no chart needed. */
function Score({ value }) {
  const ink = value >= 85 ? '#2BD9A8' : value >= 60 ? '#FFD23F' : '#FF3D7F';
  const circumference = 2 * Math.PI * 42;
  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0" role="img" aria-label={`SEO score ${value} out of 100`}>
        <circle cx="50" cy="50" r="42" fill="none" stroke="#15182B" strokeOpacity="0.15" strokeWidth="10" />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={ink}
          strokeWidth="10"
          strokeLinecap="butt"
          strokeDasharray={`${(value / 100) * circumference} ${circumference}`}
          transform="rotate(-90 50 50)"
        />
        <text x="50" y="57" textAnchor="middle" className="fill-text" style={{ fontSize: 26, fontWeight: 800 }}>
          {value}
        </text>
      </svg>
      <div>
        <p className="font-display text-step-1 font-semibold">
          {value >= 85 ? 'In good shape' : value >= 60 ? 'Worth a tidy up' : 'Needs attention'}
        </p>
        <p className="mt-1 text-step--1 text-muted">
          Scored from the checks below. Fix the red ones first — each one blocks something a search engine needs.
        </p>
      </div>
    </div>
  );
}

export default function SeoTab({ siteUrl }) {
  const [audit, setAudit] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const load = () =>
    api
      .seoAudit()
      .then(setAudit)
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const refresh = async () => {
    setBusy(true);
    setError('');
    try {
      const data = await api.seoRefresh();
      setAudit(data);
      setResult(data.run);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p className="border border-line bg-brass px-4 py-3 font-semibold text-text">{error}</p>;
  if (!audit) return <Empty>Running the checks</Empty>;

  const failing = audit.checks.filter((c) => c.status !== 'pass');

  return (
    <div className="space-y-6">
      <Card
        title="SEO health"
        action={
          <button type="button" className="btn btn-primary px-4 py-2" onClick={refresh} disabled={busy}>
            {busy ? 'Refreshing' : 'Refresh SEO'}
          </button>
        }
      >
        <Score value={audit.score} />
        <p className="mt-4 text-step--1 text-muted">
          Refreshing rebuilds <code className="font-semibold">sitemap.xml</code> from your current projects, re-checks
          everything here, and tells the search engines there is something new to crawl.
        </p>
      </Card>

      {result && (
        <Card title="Last refresh">
          <dl className="grid gap-3 sm:grid-cols-3">
            <div>
              <dt className="label">URLs in the sitemap</dt>
              <dd className="font-display text-step-2 font-semibold">{result.urls}</dd>
            </div>
            <div>
              <dt className="label">Sitemap</dt>
              <dd>
                <a href={result.sitemapUrl} target="_blank" rel="noreferrer" className="break-all underline hover:text-brass">
                  {result.sitemapUrl}
                </a>
              </dd>
            </div>
            <div>
              <dt className="label">Ran at</dt>
              <dd className="text-step-0">{new Date(result.at).toLocaleString()}</dd>
            </div>
          </dl>
          <ul className="mt-4 space-y-1.5">
            {result.pings.map((ping) => (
              <li key={ping.engine} className="flex items-center justify-between gap-3 border border-line px-3 py-1.5">
                <span className="text-step--1 font-semibold">{ping.engine}</span>
                <span className="flex items-center gap-2 text-step--1 text-muted">
                  {ping.detail}
                  <Status status={ping.ok ? 'pass' : 'warn'} />
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card title={failing.length ? `${failing.length} things to fix` : 'Every check passes'}>
        <ul className="space-y-2">
          {audit.checks.map((check) => (
            <li key={check.name} className="border border-line p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-step-0 font-semibold">{check.name}</p>
                  <p className="mt-0.5 text-step--1 text-muted">{check.detail}</p>
                </div>
                <Status status={check.status} />
              </div>
              {check.status !== 'pass' && check.fix && (
                <p className="mt-2 border-t border-line-soft pt-2 text-step--1 font-semibold">{check.fix}</p>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Files search engines read">
        <ul className="space-y-2 text-step--1">
          {[
            ['sitemap.xml', '/sitemap.xml', 'Every page and project, rebuilt when you refresh.'],
            ['robots.txt', '/robots.txt', 'Allows the site, keeps /admin out of the index.'],
            ['Structured data', '/api/seo/jsonld', 'Person, WebSite and one entry per project.'],
          ].map(([label, path, note]) => (
            <li key={path} className="flex flex-wrap items-center justify-between gap-2 border border-line px-3 py-2">
              <span className="font-display font-semibold">{label}</span>
              <span className="text-muted">{note}</span>
              <a href={path} target="_blank" rel="noreferrer" className="underline hover:text-brass">
                Open
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-step--1 text-muted">
          Submit the sitemap once in Google Search Console and Bing Webmaster Tools. After that, Refresh SEO rebuilds
          it and tells Bing and Yandex straight away; Google re-reads it on its own schedule.
        </p>
      </Card>

      {audit.history?.length > 0 && (
        <Card title="Earlier refreshes">
          <ul className="space-y-1.5 text-step--1">
            {audit.history.map((run) => (
              <li key={run.at} className="flex justify-between gap-3 border-b border-line-soft pb-1.5">
                <span>{new Date(run.at).toLocaleString()}</span>
                <span className="font-semibold">Score {run.score} · {run.urls} URLs</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
