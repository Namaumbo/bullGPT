import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart2, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { getStats, getHistory, getProfile } from '../api'
import StatCard from '../components/StatCard'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const TREND_ICON = { bullish: TrendingUp, bearish: TrendingDown, sideways: Minus }
const TREND_COLOR = { bullish: 'text-bull-green', bearish: 'text-bull-red', sideways: 'text-yellow-400' }

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    getStats().then(r => setStats(r.data))
    getHistory(0, 5).then(r => setRecent(r.data))
    getProfile().then(r => setProfile(r.data))
  }, [])

  const pieData = stats
    ? [
        { name: 'Bullish', value: stats.trend_distribution.bullish, color: '#00c896' },
        { name: 'Bearish', value: stats.trend_distribution.bearish, color: '#ff4757' },
        { name: 'Sideways', value: stats.trend_distribution.sideways, color: '#facc15' },
      ].filter(d => d.value > 0)
    : []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-bull-muted text-sm mt-0.5">
            {profile ? `${profile.trading_style} trader · ${profile.experience_level}` : 'Welcome back'}
          </p>
        </div>
        <Link
          to="/analysis"
          className="flex items-center gap-2 px-4 py-2 bg-bull-green text-bull-dark font-semibold rounded-lg hover:bg-bull-green/90 transition-colors text-sm"
        >
          <BarChart2 size={15} /> New Analysis
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Analyses" value={stats?.total_analyses ?? 0} color="blue" />
        <StatCard label="Win Rate" value={`${stats?.win_rate ?? 0}%`} sub={`${stats?.rated_trades ?? 0} rated`} color="green" />
        <StatCard label="Correct" value={stats?.correct_predictions ?? 0} color="green" />
        <StatCard label="Rated Trades" value={stats?.rated_trades ?? 0} color="blue" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {pieData.length > 0 && (
          <div className="bg-bull-card border border-bull-border rounded-xl p-5">
            <p className="text-sm font-semibold mb-4">Trend Distribution</p>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                  {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#9ca3af' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-2">
              {pieData.map(d => (
                <span key={d.name} className="flex items-center gap-1.5 text-xs text-bull-muted">
                  <span className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                  {d.name} ({d.value})
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="bg-bull-card border border-bull-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold">Recent Analyses</p>
            <Link to="/history" className="text-xs text-bull-green hover:underline">View all</Link>
          </div>
          {recent.length === 0 ? (
            <div className="text-center py-8 text-bull-muted text-sm">
              No analyses yet.{' '}
              <Link to="/analysis" className="text-bull-green hover:underline">Upload your first chart</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recent.map(a => {
                const Icon = TREND_ICON[a.trend] || Minus
                return (
                  <div key={a.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors">
                    <Icon size={16} className={TREND_COLOR[a.trend] || 'text-gray-400'} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{a.asset} <span className="text-bull-muted text-xs">· {a.timeframe}</span></p>
                      <p className="text-xs text-bull-muted">{new Date(a.created_at).toLocaleDateString()}</p>
                    </div>
                    {a.was_correct != null && (
                      <span className={`text-xs px-1.5 py-0.5 rounded ${a.was_correct ? 'bg-bull-green/10 text-bull-green' : 'bg-bull-red/10 text-bull-red'}`}>
                        {a.was_correct ? 'Win' : 'Loss'}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
