import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { DrillSet } from '../types'

export default function Drills() {
  const [drillSet, setDrillSet] = useState<DrillSet | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getDrills().then((d) => {
      if (d?.drills) setDrillSet(d)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const drills = drillSet?.drills ?? []

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <h2 className="text-2xl font-bold">🎯 Speed Reading Drills</h2>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-t-2 border-blue-500 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Loading drills...</p>
        </div>
      ) : drills.length === 0 ? (
        <div className="text-center py-12 bg-gray-900 border border-gray-800 rounded-xl">
          <div className="text-4xl mb-4">🎯</div>
          <h3 className="text-lg font-semibold mb-2">No Drills Yet</h3>
          <p className="text-gray-400 mb-4">Complete training exercises first so our AI agents can create personalized drills for you.</p>
          <Link to="/train"
            className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors">
            Start Training
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {drillSet?.session_summary && (
            <div className="text-sm text-gray-500">{drillSet.session_summary}</div>
          )}
          {drills.map((d, i) => (
            <Link
              key={i}
              to={`/drill/${encodeURIComponent(d.name)}`}
              className="block bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-blue-600 hover:bg-gray-800/50 transition-all group"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-lg group-hover:text-blue-300 transition-colors">{d.name}</h3>
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 ${
                    d.difficulty === 'Easy' ? 'bg-green-900/50 text-green-300' :
                    d.difficulty === 'Medium' ? 'bg-yellow-900/50 text-yellow-300' :
                    'bg-red-900/50 text-red-300'
                  }`}>{d.difficulty}</span>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-purple-900/50 text-purple-300 flex-shrink-0">
                  {d.duration_minutes} min
                </span>
              </div>
              <p className="text-sm text-gray-400 mb-3">{d.description}</p>
              {d.tags && d.tags.length > 0 && (
                <div className="flex gap-1.5 flex-wrap">
                  {d.tags.map((t, j) => (
                    <span key={j} className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700">
                      {t}
                    </span>
                  ))}
                </div>
              )}
              <div className="text-xs text-blue-400 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                Start drill →
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="flex gap-3">
        <Link to="/train"
          className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors">
          Back to Training
        </Link>
        <Link to="/dashboard"
          className="inline-block px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium transition-colors">
          Dashboard
        </Link>
      </div>
    </div>
  )
}
