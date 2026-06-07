import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, CartesianGrid,
} from 'recharts'
import styles from './Metrics.module.css'

// Per-algorithm accent colours (same order as ALGO_LABELS in App.jsx)
const ALGO_COLORS = {
  'Backtracking':  '#d4a43a',
  'Fwd Check':     '#6db3f2',
  'AC-3 + MRV':    '#a78bfa',
  'Simul. Anneal': '#fb923c',
}

function colorOf(name) {
  return ALGO_COLORS[name] ?? '#888'
}

function fmt(n) {
  if (n === undefined || n === null) return '—'
  if (typeof n !== 'number') return String(n)
  return n.toLocaleString()
}

// ── Custom tooltip ──────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className={styles.tooltip}>
      <p className={styles.ttLabel}>{label}</p>
      <p className={styles.ttVal}>{payload[0].value}s</p>
    </div>
  )
}

// ── Pivot table: metrics as rows, algos as columns ──
function PivotTable({ rows }) {
  const metrics = [
    { key: 'time_seconds',     label: 'Time (s)'    },
    { key: 'states_explored',  label: 'States'      },
    { key: 'backtracks',       label: 'Backtracks'  },
  ]

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.metricHeader}></th>
            {rows.map(r => (
              <th key={r.name} style={{ color: colorOf(r.name) }}>
                {r.name}
                <span className={`${styles.resultBadge} ${r.success ? styles.ok : styles.fail}`}>
                  {r.success ? '✓' : '✗'}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {metrics.map(m => (
            <tr key={m.key}>
              <td className={styles.metricLabel}>{m.label}</td>
              {rows.map(r => (
                <td key={r.name} className={styles.metricVal}>
                  {fmt(r.metrics[m.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Time bar chart ──────────────────────────────────
function TimeChart({ rows }) {
  const data = rows.map(r => ({
    name: r.name,
    time: r.metrics.time_seconds,
  }))

  return (
    <div className={styles.chartWrap}>
      <p className={styles.chartLabel}>Solve Time (seconds)</p>
      <ResponsiveContainer width="100%" height={110}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -10 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.05)"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fill: '#55536a', fontSize: 9, fontFamily: 'Syne, sans-serif' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#55536a', fontSize: 9, fontFamily: 'Syne, sans-serif' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
          <Bar dataKey="time" radius={[3, 3, 0, 0]} maxBarSize={40}>
            {data.map((entry, i) => (
              <Cell key={i} fill={colorOf(entry.name)} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ── Single-solver panel ─────────────────────────────
function SinglePanel({ success, metrics }) {
  return (
    <div className={styles.single}>
      <div className={`${styles.status} ${success ? styles.ok : styles.fail}`}>
        {success ? 'SOLVED' : 'FAILED'}
      </div>
      <div className={styles.statRow}>
        <Stat label="Time"       value={`${metrics.time_seconds}s`} />
        <Stat label="States"     value={fmt(metrics.states_explored)} />
        <Stat label="Backtracks" value={fmt(metrics.backtracks)} />
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statVal}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  )
}

// ── Root component ──────────────────────────────────
export default function Metrics({ data }) {
  if (!data) return null

  return (
    <div className={styles.panel}>
      <p className={styles.heading}>
        {data.mode === 'all' ? 'Comparison Results' : 'Solver Metrics'}
      </p>

      {data.mode === 'all' ? (
        <>
          <PivotTable rows={data.rows} />
          <TimeChart  rows={data.rows} />
        </>
      ) : (
        <SinglePanel success={data.success} metrics={data.metrics} />
      )}
    </div>
  )
}
