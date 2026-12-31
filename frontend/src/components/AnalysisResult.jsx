import { useState } from 'react'
import { TrendingUp, TrendingDown, Minus, Target, AlertCircle } from 'lucide-react'
import { updateOutcome } from '../api'

const TREND_ICONS = {
  bullish: <TrendingUp size={18} className="text-bull-green" />,
  bearish: <TrendingDown size={18} className="text-bull-red" />,
  sideways: <Minus size={18} className="text-yellow-400" />,
}

function parseList(val) {
  if (!val) return []
  if (Array.isArray(val)) return val
  try { return JSON.parse(val.replace(/'/g, '"')) } catch { return [val] }
}

export default function AnalysisResult({ analysisId, result, imageUrl }) {
  const [outcomeSet, setOutcomeSet] = useState(false)
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const bull = result.bullish_probability ?? result.bullish_probability
  const bear = result.bearish_probability ?? result.bearish_probability
  const supports = parseList(result.support_levels)
  const resistances = parseList(result.resistance_levels)
  const fibs = parseList(result.fibonacci_levels)
  const zones = parseList(result.key_zones)

  async function submitOutcome(was_correct) {
    setSaving(true)
    await updateOutcome(analysisId, was_correct ? 'correct' : 'incorrect', was_correct, notes)
    setOutcomeSet(true)
    setSaving(false)
  }

  return (
    <div className="space-y-4">
      {imageUrl && (
        <div className="rounded-xl overflow-hidden border border-bull-border">
          <img src={imageUrl} alt="Uploaded chart" className="w-full object-contain max-h-80 bg-black" />
        </div>
      )}

      <div className="flex items-center gap-3 bg-bull-card border border-bull-border rounded-xl p-4">
        {TREND_ICONS[result.trend] || <Minus size={18} />}
        <div>
          <p className="text-xs text-bull-muted uppercase tracking-wider">Overall Trend</p>
          <p className="font-semibold capitalize">{result.trend}</p>
        </div>
        {result.rsi_value && (
          <div className="ml-auto text-right">
            <p className="text-xs text-bull-muted uppercase tracking-wider">RSI</p>
            <p className="font-semibold">{result.rsi_value} <span className="text-bull-muted text-xs">({result.rsi_signal})</span></p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-bull-green/5 border border-bull-green/20 rounded-xl p-4 glow-green">
          <div className="flex items-center justify-between mb-2">
            <span className="text-bull-green font-bold text-sm">BULLISH</span>
            <span className="text-bull-green font-bold text-xl">{result.bullish_probability}%</span>
          </div>
          <div className="w-full bg-bull-border rounded-full h-1.5 mb-3">
            <div className="bg-bull-green h-1.5 rounded-full" style={{ width: `${result.bullish_probability}%` }} />
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">{result.bullish_scenario}</p>
          {result.bullish_target && (
            <p className="text-xs text-bull-green mt-2 flex items-center gap-1">
              <Target size={11} /> Target: {result.bullish_target}
            </p>
          )}
        </div>

        <div className="bg-bull-red/5 border border-bull-red/20 rounded-xl p-4 glow-red">
          <div className="flex items-center justify-between mb-2">
            <span className="text-bull-red font-bold text-sm">BEARISH</span>
            <span className="text-bull-red font-bold text-xl">{result.bearish_probability}%</span>
          </div>
          <div className="w-full bg-bull-border rounded-full h-1.5 mb-3">
            <div className="bg-bull-red h-1.5 rounded-full" style={{ width: `${result.bearish_probability}%` }} />
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">{result.bearish_scenario}</p>
          {result.bearish_target && (
            <p className="text-xs text-bull-red mt-2 flex items-center gap-1">
              <Target size={11} /> Target: {result.bearish_target}
            </p>
          )}
        </div>
      </div>

      {(supports.length > 0 || resistances.length > 0) && (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-bull-card border border-bull-border rounded-xl p-4">
            <p className="text-xs text-bull-muted uppercase tracking-wider mb-2">Support Levels</p>
            {supports.map((s, i) => (
              <p key={i} className="text-sm text-bull-green font-mono">{s}</p>
            ))}
          </div>
          <div className="bg-bull-card border border-bull-border rounded-xl p-4">
            <p className="text-xs text-bull-muted uppercase tracking-wider mb-2">Resistance Levels</p>
            {resistances.map((r, i) => (
              <p key={i} className="text-sm text-bull-red font-mono">{r}</p>
            ))}
          </div>
        </div>
      )}

      {fibs.length > 0 && (
        <div className="bg-bull-card border border-bull-border rounded-xl p-4">
          <p className="text-xs text-bull-muted uppercase tracking-wider mb-2">Fibonacci Levels</p>
          <div className="flex flex-wrap gap-2">
            {fibs.map((f, i) => (
              <span key={i} className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-1 rounded">{f}</span>
            ))}
          </div>
        </div>
      )}

      {zones.length > 0 && (
        <div className="bg-bull-card border border-bull-border rounded-xl p-4">
          <p className="text-xs text-bull-muted uppercase tracking-wider mb-2">Key Zones to Watch</p>
          {zones.map((z, i) => (
            <p key={i} className="text-sm text-gray-300 flex items-start gap-1.5 mb-1">
              <AlertCircle size={13} className="text-yellow-400 mt-0.5 shrink-0" /> {z}
            </p>
          ))}
        </div>
      )}

      {result.summary && (
        <div className="bg-bull-card border border-bull-border rounded-xl p-4">
          <p className="text-xs text-bull-muted uppercase tracking-wider mb-2">AI Summary</p>
          <p className="text-sm text-gray-200 leading-relaxed">{result.summary}</p>
        </div>
      )}

      {analysisId && !outcomeSet && (
        <div className="bg-bull-card border border-bull-border rounded-xl p-4 space-y-3">
          <p className="text-sm font-medium">Track this prediction</p>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Optional notes..."
            className="w-full bg-bull-dark border border-bull-border rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-bull-muted resize-none h-16 focus:outline-none focus:border-bull-green/50"
          />
          <div className="flex gap-2">
            <button
              onClick={() => submitOutcome(true)}
              disabled={saving}
              className="flex-1 py-2 rounded-lg bg-bull-green/10 text-bull-green border border-bull-green/20 text-sm font-medium hover:bg-bull-green/20 transition-colors"
            >
              Prediction Correct
            </button>
            <button
              onClick={() => submitOutcome(false)}
              disabled={saving}
              className="flex-1 py-2 rounded-lg bg-bull-red/10 text-bull-red border border-bull-red/20 text-sm font-medium hover:bg-bull-red/20 transition-colors"
            >
              Prediction Wrong
            </button>
          </div>
        </div>
      )}

      {outcomeSet && (
        <div className="text-center text-bull-green text-sm py-3 bg-bull-green/5 border border-bull-green/20 rounded-xl">
          Outcome recorded — your win rate has been updated.
        </div>
      )}
    </div>
  )
}
