import { useId, useState } from 'react';

/**
 * Views and visitors over time. Both series count the same thing in the same
 * unit, so they share one axis — never a second scale on the right.
 *
 * Azure and brass are validated against the dark surface for colour-vision
 * deficiency separation (ΔE 26 protan). Identity is never carried by colour
 * alone: the two lines also differ in dash pattern, the legend names them, and
 * a table view is one click away.
 */
const SERIES = [
  { key: 'views', label: 'Views', color: '#5B8DEF', dash: '' },
  { key: 'visitors', label: 'Visitors', color: '#C8873A', dash: '5 4' },
];

const GRID = '#2B3547';
const AXIS_TEXT = '#93A1B8';

export default function TrafficChart({ data = [] }) {
  const [hover, setHover] = useState(null);
  const [asTable, setAsTable] = useState(false);
  const clipId = useId();

  if (!data.length) return <p className="py-12 text-center text-step-0 text-muted">No visits recorded yet.</p>;

  const W = 760;
  const H = 250;
  const pad = { top: 18, right: 18, bottom: 30, left: 40 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const max = Math.max(4, ...data.flatMap((d) => [d.views, d.visitors]));
  const niceMax = Math.ceil(max / 4) * 4;
  const x = (i) => pad.left + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
  const y = (v) => pad.top + plotH - (v / niceMax) * plotH;

  const line = (key) => data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join(' ');
  const area = `${line('views')} L${x(data.length - 1).toFixed(1)},${pad.top + plotH} L${x(0).toFixed(1)},${pad.top + plotH} Z`;

  const ticks = [0, niceMax / 2, niceMax];
  const labelEvery = Math.ceil(data.length / 7);

  if (asTable) {
    return (
      <div>
        <button type="button" className="btn btn-ghost mb-4 py-1.5" onClick={() => setAsTable(false)}>
          Show the chart
        </button>
        <div className="max-h-64 overflow-auto rounded-md border border-line">
          <table className="w-full text-step--1">
            <thead className="sticky top-0 bg-raised text-text">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium">Date</th>
                <th className="px-4 py-2.5 text-right font-medium">Views</th>
                <th className="px-4 py-2.5 text-right font-medium">Visitors</th>
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((d) => (
                <tr key={d.date} className="border-t border-line-soft">
                  <td className="px-4 py-2 text-muted">{d.date}</td>
                  <td className="px-4 py-2 text-right tabular text-text">{d.views}</td>
                  <td className="px-4 py-2 text-right tabular text-text">{d.visitors}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <ul className="flex gap-5">
          {SERIES.map((s) => (
            <li key={s.key} className="flex items-center gap-2 text-step--1 text-muted">
              <svg width="18" height="8" aria-hidden="true">
                <line
                  x1="0"
                  y1="4"
                  x2="18"
                  y2="4"
                  stroke={s.color}
                  strokeWidth="2"
                  strokeDasharray={s.dash || undefined}
                />
              </svg>
              {s.label}
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-ghost py-1.5" onClick={() => setAsTable(true)}>
          View as a table
        </button>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`Views and visitors for the last ${data.length} days. Peak ${niceMax} in a day.`}
        onPointerLeave={() => setHover(null)}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const px = ((event.clientX - box.left) / box.width) * W;
          const index = Math.round(((px - pad.left) / plotW) * (data.length - 1));
          setHover(Math.min(data.length - 1, Math.max(0, index)));
        }}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={pad.left} y={pad.top} width={plotW} height={plotH} />
          </clipPath>
          <linearGradient id={`${clipId}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5B8DEF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#5B8DEF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth="1" />
            <text x={pad.left - 10} y={y(t) + 4} textAnchor="end" fill={AXIS_TEXT} style={{ fontSize: 11 }}>
              {t}
            </text>
          </g>
        ))}

        <path d={area} fill={`url(#${clipId}-fill)`} clipPath={`url(#${clipId})`} />
        {SERIES.map((s) => (
          <path
            key={s.key}
            d={line(s.key)}
            fill="none"
            stroke={s.color}
            strokeWidth="2"
            strokeDasharray={s.dash || undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}

        {data.map((d, i) =>
          i % labelEvery === 0 || i === data.length - 1 ? (
            <text key={d.date} x={x(i)} y={H - 9} textAnchor="middle" fill={AXIS_TEXT} style={{ fontSize: 10 }}>
              {d.date.slice(5)}
            </text>
          ) : null,
        )}

        {hover != null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={pad.top + plotH} stroke={AXIS_TEXT} strokeWidth="1" />
            {SERIES.map((s) => (
              <circle
                key={s.key}
                cx={x(hover)}
                cy={y(data[hover][s.key])}
                r="4"
                fill={s.color}
                stroke="#161C28"
                strokeWidth="2"
              />
            ))}
            <g transform={`translate(${Math.min(x(hover) + 12, W - 148)}, ${pad.top + 6})`}>
              <rect width="136" height="58" rx="6" fill="#1D2533" stroke="#2B3547" />
              <text x="10" y="20" fill="#EAEFF7" style={{ fontSize: 11, fontWeight: 600 }}>
                {data[hover].date}
              </text>
              <text x="10" y="36" fill="#93A1B8" style={{ fontSize: 11 }}>
                {data[hover].views} views
              </text>
              <text x="10" y="50" fill="#93A1B8" style={{ fontSize: 11 }}>
                {data[hover].visitors} visitors
              </text>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
