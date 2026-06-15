import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="text-6xl mb-4">📖</div>
        <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          Foveon
        </h1>
        <p className="text-xl text-gray-400 mb-2">Train Your Peripheral Vision, Read Faster</p>
        <p className="text-gray-500 max-w-lg mx-auto">
          Train your reading speed, expand your peripheral vision like a pilot, and boost comprehension.
          3 AI agents analyze your performance and create a personalized training plan.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-12">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
          <div className="text-3xl mb-2">⚡</div>
          <h3 className="font-semibold mb-1">Speed Test</h3>
          <p className="text-sm text-gray-400">Measure your reading speed (WPM) and comprehension baseline</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
          <div className="text-3xl mb-2">👁️</div>
          <h3 className="font-semibold mb-1">Peripheral Vision</h3>
          <p className="text-sm text-gray-400">Train your visual span like Air Force pilots — see more words per glance</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
          <div className="text-3xl mb-2">🚀</div>
          <h3 className="font-semibold mb-1">RSVP Mode</h3>
          <p className="text-sm text-gray-400">Flash words one at a time at increasing speed — eliminate eye movement</p>
        </div>
      </div>

      <div className="text-center">
        <Link
          to="/train"
          className="inline-block px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-lg font-semibold transition-colors glow-blue"
        >
          Start Training →
        </Link>
      </div>

      <div className="mt-16 bg-gray-900/50 border border-gray-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-3">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-400">
          <div>
            <div className="text-blue-400 font-medium mb-1">1. Train</div>
            <p>Take speed tests, train peripheral vision, and practice RSVP reading at your own pace.</p>
          </div>
          <div>
            <div className="text-purple-400 font-medium mb-1">2. AI Analyzes</div>
            <p>3 AI agents study your reading patterns, identify weak areas, and recommend techniques grounded in reading science.</p>
          </div>
          <div>
            <div className="text-green-400 font-medium mb-1">3. Improve</div>
            <p>Follow personalized drills and track your WPM, comprehension, and peripheral accuracy over time.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
