import { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp } from 'lucide-react'
import { getHistory, getAnalysis } from '../api'
import AnalysisResult from '../components/AnalysisResult'

const TREND_ICON = { bullish: TrendingUp, bearish: TrendingDown, sideways: Minus }
const TREND_COLOR = { bullish: 'text-bull-green', bearish: 'text-bull-red', sideways: 'text-yellow-400' }

function HistoryRow({ item }) {
  const [expanded, setExpanded] = useState(false)
  const [detail, setDetail] = useState(null)
  const Icon = TREND_ICON[item.trend] || Minus

  async function toggle() {
    if (!expanded && !detail) {
      const { data } = await getAnalysis(item.id)
      setDetail(data)
    }
    setExpanded(e => !e)
  }

  return (
    <div className="bg-bull-card border border-bull-border rounded-xl overflow-hidden">
      <button
        onClick={toggle}
        className="w-full flex items-center gap-4 p-4 hover:bg-white/3 transition-colors text-left"
      >
        <Icon size={18} className={TREND_COLOR[item.trend] || 'text-gray-400'} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{item.asset}</span>
            <span className="text-bull-muted text-xs">· {item.timeframe}</span>
          </div>
          <p className="text-xs text-bull-muted">{new Date(item.created_at).toLocaleString()}</p>
        </div>
        <div className="flex items-center gap-3">
          {item.bullish_probability != null && (
            <span className="text-xs text-bull-green font-mono">{item.bullish_probability}% bull</span>
          )}
          {item.was_correct != null ? (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${item.was_correct ? 'bg-bull-green/10 text-bull-green' : 'bg-bull-red/10 text-bull-red'}`}>
              {item.was_correct ? 'Win' : 'Loss'}
            </span>
          ) : (
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700/40 text-bull-muted">Pending</span>
          )}
          {expanded ? <ChevronUp size={14} className="text-bull-muted" /> : <ChevronDown size={14} className="text-bull-muted" />}
        </div>
      </button>

      {expanded && detail && (
        <div className="border-t border-bull-border p-4">
          <AnalysisResult
            analysisId={item.id}
            result={detail}
            imageUrl={detail.image_path ? `/uploads/${detail.image_path.split('/').pop()}` : null}
          />
        </div>
      )}
    </div>
  )
}

export default function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getHistory().then(r => { setHistory(r.data); setLoading(false) })
  }, [])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Analysis History</h1>
        <p className="text-bull-muted text-sm mt-0.5">All your past chart analyses. Click any row to expand.</p>
      </div>

      {loading ? (
        <div className="text-center text-bull-muted py-16">Loading...</div>
      ) : history.length === 0 ? (
        <div className="text-center text-bull-muted py-16">No analyses yet. Start by uploading a chart.</div>
      ) : (
        <div className="space-y-2">
          {history.map(item => <HistoryRow key={item.id} item={item} />)}
        </div>
      )}
    </div>
  )
}
