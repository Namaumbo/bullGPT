export default function StatCard({ label, value, sub, color = 'green' }) {
  const accent = color === 'green' ? 'text-bull-green' : color === 'red' ? 'text-bull-red' : 'text-blue-400'
  return (
    <div className="bg-bull-card border border-bull-border rounded-xl p-5">
      <p className="text-bull-muted text-xs uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-3xl font-bold ${accent}`}>{value}</p>
      {sub && <p className="text-bull-muted text-xs mt-1">{sub}</p>}
    </div>
  )
}
