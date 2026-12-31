import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, Loader2, BarChart2 } from 'lucide-react'
import { uploadChart } from '../api'
import AnalysisResult from '../components/AnalysisResult'

export default function Analysis() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [asset, setAsset] = useState('')
  const [timeframe, setTimeframe] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [analysisId, setAnalysisId] = useState(null)
  const [error, setError] = useState('')

  const onDrop = useCallback((accepted) => {
    const f = accepted[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setResult(null)
    setError('')
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 1,
  })

  async function handleAnalyse() {
    if (!file) return
    setLoading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('asset', asset || 'Unknown')
      fd.append('timeframe', timeframe || 'Unknown')
      const { data } = await uploadChart(fd)
      setResult(data.result)
      setAnalysisId(data.id)
    } catch (e) {
      setError(e.response?.data?.detail || 'Analysis failed. Check your API key and try again.')
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setFile(null)
    setPreview(null)
    setResult(null)
    setAnalysisId(null)
    setError('')
    setAsset('')
    setTimeframe('')
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><BarChart2 size={22} /> Chart Analysis</h1>
        <p className="text-bull-muted text-sm mt-0.5">Upload a screenshot of any trading chart for AI-powered technical analysis.</p>
      </div>

      {!result ? (
        <>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              isDragActive ? 'border-bull-green bg-bull-green/5' : 'border-bull-border hover:border-bull-green/40 hover:bg-white/2'
            }`}
          >
            <input {...getInputProps()} />
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-52 mx-auto rounded-lg object-contain" />
            ) : (
              <div className="space-y-2">
                <Upload size={32} className="mx-auto text-bull-muted" />
                <p className="text-sm text-bull-muted">Drag & drop a chart screenshot, or click to select</p>
                <p className="text-xs text-bull-muted/60">JPG, PNG, WebP supported</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-bull-muted uppercase tracking-wider mb-1 block">Asset / Pair</label>
              <input
                value={asset}
                onChange={e => setAsset(e.target.value)}
                placeholder="e.g. EUR/USD, BTC, AAPL"
                className="w-full bg-bull-card border border-bull-border rounded-lg px-3 py-2.5 text-sm text-gray-200 placeholder-bull-muted focus:outline-none focus:border-bull-green/50"
              />
            </div>
            <div>
              <label className="text-xs text-bull-muted uppercase tracking-wider mb-1 block">Timeframe</label>
              <select
                value={timeframe}
                onChange={e => setTimeframe(e.target.value)}
                className="w-full bg-bull-card border border-bull-border rounded-lg px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-bull-green/50"
              >
                <option value="">Select...</option>
                {['1m','5m','15m','30m','1H','4H','1D','1W','1M'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="bg-bull-red/10 border border-bull-red/20 text-bull-red text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          <button
            onClick={handleAnalyse}
            disabled={!file || loading}
            className="w-full py-3 rounded-xl font-semibold text-sm transition-all bg-bull-green text-bull-dark hover:bg-bull-green/90 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <><Loader2 size={16} className="animate-spin" /> Analysing chart...</>
            ) : (
              <><BarChart2 size={16} /> Analyse Chart</>
            )}
          </button>
        </>
      ) : (
        <>
          <AnalysisResult analysisId={analysisId} result={result} imageUrl={preview} />
          <button
            onClick={reset}
            className="w-full py-2.5 rounded-xl border border-bull-border text-bull-muted text-sm hover:text-white hover:border-white/20 transition-colors"
          >
            Analyse Another Chart
          </button>
        </>
      )}
    </div>
  )
}
