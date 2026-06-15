import { useState, useEffect } from 'react'
import { api } from '../api/client'
import type { ProgressData } from '../types'

export default function Dashboard() {
  const [data, setData] = useState<ProgressData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getProgress().then((d) => {
      setData(d)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-8 h-8 border-t-2 border-blue-500 rounded-full mx-auto mb-4"></div>
        <p className="text-gray-400">Loading your progress...</p>
      </div>
    )
  }

  if (!data || data.total_sessions === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">📈</div>
        <h2 className="text-xl font-bold mb-2">No Data Yet</h2>
        <p className="text-gray-400 mb-6">Complete a training session to see your progress here.</p>
        <a href="/train"
          className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors">
          Start Training
        </a>
      </div>
    )
  }

  const wpmData = data.wpm_history ?? []
  const compData = data.comprehension_history ?? []
  const periphData = data.peripheral_history ?? []

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <h2 className="text-2xl font-bold">📈 Your Dashboard</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Sessions" value={data.total_sessions} unit="" color="blue" />
        <MetricCard label="Avg WPM" value={data.avg_wpm ?? 0} unit="wpm" color="green" />
        <MetricCard label="Comprehension" value={Math.round((data.avg_comprehension ?? 0) * 100)} unit="%" color="purple" />
        <MetricCard label="Peripheral Accuracy" value={Math.round((data.avg_peripheral_accuracy ?? 0) * 100)} unit="%" color="yellow" />
      </div>

      {/* WPM History Chart */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="font-semibold mb-3">Reading Speed History</h3>
        {wpmData.length > 0 ? (
          <BarChart data={wpmData} label="WPM" color="blue" />
        ) : (
          <p className="text-sm text-gray-500 italic">No speed test data yet.</p>
        )}
      </div>

      {/* Comprehension History */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="font-semibold mb-3">Comprehension History</h3>
        {compData.length > 0 ? (
          <BarChart data={compData.map((v) => Math.round(v * 100))} label="%" color="purple" />
        ) : (
          <p className="text-sm text-gray-500 italic">No comprehension data yet.</p>
        )}
      </div>

      {/* Peripheral Accuracy */}
      {periphData.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h3 className="font-semibold mb-3">Peripheral Vision Accuracy</h3>
          <BarChart data={periphData.map((v) => Math.round(v * 100))} label="%" color="yellow" />
        </div>
      )}
    </div>
  )
}

function MetricCard({ label, value, unit, color }: {
  label: string; value: number; unit: string; color: 'blue' | 'green' | 'purple' | 'yellow'
}) {
  const colorMap = { blue: 'text-blue-400', green: 'text-green-400', purple: 'text-purple-400', yellow: 'text-yellow-400' }
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
      <div className="text-xs text-gray-400 mb-1">{label}</div>
      <div className={`text-2xl font-bold ${colorMap[color]}`}>{value}<span className="text-sm ml-0.5">{unit}</span></div>
    </div>
  )
}

function BarChart({ data, label, color }: { data: number[], label: string, color: 'blue' | 'purple' | 'yellow' }) {
  const colorMap = { blue: 'bg-blue-500', purple: 'bg-purple-500', yellow: 'bg-yellow-500' }
  const max = Math.max(...data, 1)
  return (
    <div className="flex items-end gap-2 h-24">
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="text-[10px] text-gray-500">{v}</div>
          <div
            className={`w-full rounded-t ${colorMap[color]} transition-all`}
            style={{ height: `${Math.max(4, (v / max) * 100)}%` }}
          />
          <div className="text-[10px] text-gray-600">{i + 1}</div>
        </div>
      ))}
    </div>
  )
}
