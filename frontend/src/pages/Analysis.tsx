import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../api/client'
import type { AnalysisResponse } from '../types'

export default function Analysis() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!sessionId) return
    let attempts = 0
    const maxAttempts = 30
    const poll = setInterval(async () => {
      attempts++
      try {
        const res = await api.getAnalysis(sessionId)
        if (res) {
          setAnalysis(res)
          setLoading(false)
          clearInterval(poll)
        }
      } catch {} finally {}
      if (attempts >= maxAttempts) {
        clearInterval(poll)
        setError('Analysis timed out. The AI agents may still be processing.')
        setLoading(false)
      }
    }, 1000)
    return () => clearInterval(poll)
  }, [sessionId])

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4 animate-pulse">🤖</div>
        <h2 className="text-xl font-bold mb-2">3 AI Agents Are Analyzing...</h2>
        <p className="text-gray-400 mb-6">Your results are being processed by the Pattern Analyzer, Coach, and Drill Generator.</p>
        <div className="w-16 h-16 border-t-2 border-blue-500 rounded-full animate-spin mx-auto"></div>
        <div className="mt-8 space-y-2 text-sm text-gray-500">
          <div className="animate-pulse">🔍 Pattern Analyzer: examining reading metrics...</div>
          <div className="animate-pulse">🧠 Coach: consulting speed reading knowledge base...</div>
          <div className="animate-pulse">🎯 Drill Generator: creating personalized exercises...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-4xl mb-4">⏰</div>
        <h2 className="text-xl font-bold mb-2">Analysis Timeout</h2>
        <p className="text-gray-400 mb-6">{error}</p>
        <button onClick={() => window.location.reload()} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors">
          Retry
        </button>
      </div>
    )
  }

  if (!analysis) return null

  const { patterns, recommendations, drills } = analysis

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <h2 className="text-2xl font-bold">📊 Analysis Report</h2>

      {/* Pattern Analyzer */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <span>🔍</span>
          <h3 className="font-semibold text-blue-300">Pattern Analyzer</h3>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-400">Speed</div>
            <div className="font-bold text-xl text-white">{patterns.reading_speed_wpm.toFixed(0)}</div>
            <div className="text-xs text-gray-500">wpm</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-400">Comprehension</div>
            <div className="font-bold text-xl text-green-400">{(patterns.comprehension_pct * 100).toFixed(0)}%</div>
            <div className="text-xs text-gray-500">avg</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-400">Peripheral</div>
            <div className="font-bold text-xl text-purple-400 capitalize">{patterns.peripheral_accuracy}</div>
            <div className="text-xs text-gray-500">accuracy</div>
          </div>
        </div>
        <div className="bg-gray-800 rounded-lg p-3 mb-3">
          <div className="text-xs text-yellow-400 mb-1">Weak Area</div>
          <div className="text-sm text-gray-300">{patterns.weak_area}</div>
        </div>
        <div>
          <div className="text-xs text-gray-400 mb-1">Pattern Description</div>
          <p className="text-sm text-gray-400 leading-relaxed">{patterns.pattern_description}</p>
        </div>
      </div>

      {/* Coach */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <span>🧠</span>
          <h3 className="font-semibold text-purple-300">Speed Reading Coach</h3>
        </div>
        {recommendations.techniques.length > 0 && (
          <div className="space-y-3 mb-4">
            {recommendations.techniques.map((t, i) => (
              <div key={i} className="bg-gray-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-1">
                  <div className="font-medium text-purple-200">{t.name}</div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    t.difficulty === 'Easy' ? 'bg-green-900/50 text-green-300' :
                    t.difficulty === 'Medium' ? 'bg-yellow-900/50 text-yellow-300' :
                    'bg-red-900/50 text-red-300'
                  }`}>{t.difficulty}</span>
                </div>
                <p className="text-sm text-gray-400 mb-2">{t.description}</p>
                <p className="text-xs text-gray-500">{t.why_helps}</p>
              </div>
            ))}
          </div>
        )}
        {recommendations.explanation && (
          <div className="text-sm text-gray-400 leading-relaxed">
            <div className="text-xs text-gray-500 mb-1">Coach Notes</div>
            <p>{recommendations.explanation}</p>
          </div>
        )}
      </div>

      {/* Drill Generator */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <span>🎯</span>
          <h3 className="font-semibold text-green-300">Recommended Drills</h3>
        </div>
          {drills.drills.length > 0 ? (
          <div className="space-y-3">
            {drills.drills.map((d, i) => (
              <a key={i}
                href={`/drill/${encodeURIComponent(d.name)}`}
                className="block bg-gray-800 rounded-lg p-4 hover:bg-gray-750 hover:ring-1 hover:ring-blue-500/30 transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="font-medium text-gray-200 group-hover:text-blue-300 transition-colors">{d.name}</div>
                  <div className="text-xs px-2 py-0.5 rounded-full bg-purple-900/50 text-purple-300">{d.duration_minutes} min</div>
                </div>
                <p className="text-sm text-gray-400 mb-2">{d.description}</p>
                {d.tags && d.tags.length > 0 && (
                  <div className="flex gap-1 flex-wrap">
                    {d.tags.map((t, j) => (
                      <span key={j} className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-400">{t}</span>
                    ))}
                  </div>
                )}
                <div className="text-xs text-blue-400 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">Start drill →</div>
              </a>
            ))}
            <div className="text-xs text-gray-500 mt-2">{drills.session_summary}</div>
          </div>
        ) : (
          <div className="text-sm text-gray-500 italic">No drills recommended yet. Complete more exercises to get personalized drills.</div>
        )}
      </div>

      <div className="flex gap-3">
        <a href="/train"
          className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors">
          Back to Training
        </a>
        <a href="/dashboard"
          className="inline-block px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium transition-colors">
          View Dashboard
        </a>
      </div>
    </div>
  )
}
