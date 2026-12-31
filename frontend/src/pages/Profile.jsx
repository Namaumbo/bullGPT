import { useEffect, useState } from 'react'
import { User, Save } from 'lucide-react'
import { getProfile, updateProfile, getStats } from '../api'
import StatCard from '../components/StatCard'

const STYLES = ['scalper', 'day_trader', 'swing_trader', 'position_trader', 'unknown']
const LEVELS = ['beginner', 'intermediate', 'advanced', 'professional']

export default function Profile() {
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [form, setForm] = useState({})
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getProfile().then(r => { setProfile(r.data); setForm(r.data) })
    getStats().then(r => setStats(r.data))
  }, [])

  async function handleSave() {
    setSaving(true)
    await updateProfile({
      trading_style: form.trading_style,
      experience_level: form.experience_level,
      preferred_assets: form.preferred_assets,
      preferred_timeframes: form.preferred_timeframes,
    })
    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 2500)
  }

  if (!profile) return <div className="text-center text-bull-muted py-16">Loading...</div>

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><User size={20} /> Trader Profile</h1>
        <p className="text-bull-muted text-sm mt-0.5">The AI adapts its analysis to your trading style after learning from your history.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Total Analyses" value={stats?.total_analyses ?? 0} color="blue" />
        <StatCard label="Win Rate" value={`${stats?.win_rate ?? 0}%`} sub={`${stats?.rated_trades ?? 0} rated`} color="green" />
      </div>

      <div className="bg-bull-card border border-bull-border rounded-xl p-5 space-y-4">
        <p className="font-semibold text-sm">Trading Preferences</p>

        <div>
          <label className="text-xs text-bull-muted uppercase tracking-wider mb-1 block">Trading Style</label>
          <select
            value={form.trading_style || 'unknown'}
            onChange={e => setForm(f => ({ ...f, trading_style: e.target.value }))}
            className="w-full bg-bull-dark border border-bull-border rounded-lg px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-bull-green/50"
          >
            {STYLES.map(s => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs text-bull-muted uppercase tracking-wider mb-1 block">Experience Level</label>
          <select
            value={form.experience_level || 'intermediate'}
            onChange={e => setForm(f => ({ ...f, experience_level: e.target.value }))}
            className="w-full bg-bull-dark border border-bull-border rounded-lg px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-bull-green/50"
          >
            {LEVELS.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs text-bull-muted uppercase tracking-wider mb-1 block">Preferred Assets</label>
          <input
            value={form.preferred_assets || ''}
            onChange={e => setForm(f => ({ ...f, preferred_assets: e.target.value }))}
            placeholder="e.g. Forex, Crypto, Stocks"
            className="w-full bg-bull-dark border border-bull-border rounded-lg px-3 py-2.5 text-sm text-gray-200 placeholder-bull-muted focus:outline-none focus:border-bull-green/50"
          />
        </div>

        <div>
          <label className="text-xs text-bull-muted uppercase tracking-wider mb-1 block">Preferred Timeframes</label>
          <input
            value={form.preferred_timeframes || ''}
            onChange={e => setForm(f => ({ ...f, preferred_timeframes: e.target.value }))}
            placeholder="e.g. 15m, 1H, 4H"
            className="w-full bg-bull-dark border border-bull-border rounded-lg px-3 py-2.5 text-sm text-gray-200 placeholder-bull-muted focus:outline-none focus:border-bull-green/50"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-2.5 rounded-xl bg-bull-green text-bull-dark font-semibold text-sm hover:bg-bull-green/90 transition-colors flex items-center justify-center gap-2"
        >
          <Save size={14} /> {saved ? 'Saved!' : 'Save Profile'}
        </button>
      </div>

      <div className="bg-bull-card border border-bull-border rounded-xl p-5">
        <p className="font-semibold text-sm mb-3">AI Adaptation Status</p>
        <div className="space-y-2 text-sm text-bull-muted">
          <div className="flex justify-between">
            <span>Detected style</span>
            <span className="text-white capitalize">{profile.trading_style?.replace('_', ' ') || 'Learning...'}</span>
          </div>
          <div className="flex justify-between">
            <span>Analyses until full adaptation</span>
            <span className="text-white">{Math.max(0, 10 - (stats?.total_analyses ?? 0))} more</span>
          </div>
          <div className="w-full bg-bull-border rounded-full h-1.5 mt-3">
            <div
              className="bg-bull-green h-1.5 rounded-full transition-all"
              style={{ width: `${Math.min(100, ((stats?.total_analyses ?? 0) / 10) * 100)}%` }}
            />
          </div>
          <p className="text-xs text-center">{Math.min(100, Math.round(((stats?.total_analyses ?? 0) / 10) * 100))}% adapted</p>
        </div>
      </div>
    </div>
  )
}
