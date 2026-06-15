import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Train from './pages/Train'
import Analysis from './pages/Analysis'
import Dashboard from './pages/Dashboard'
import Drills from './pages/Drills'
import DrillDetail from './pages/DrillDetail'

function Nav() {
  const location = useLocation()
  const links = [
    { to: '/', label: 'Home', icon: '🏠' },
    { to: '/train', label: 'Train', icon: '⚡' },
    { to: '/drills', label: 'Drills', icon: '🎯' },
    { to: '/dashboard', label: 'Progress', icon: '📊' },
  ]
  return (
    <nav className="flex items-center gap-1 p-3 bg-gray-900 border-b border-gray-800">
      <span className="text-xl font-bold mr-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
        Foveon
      </span>
      {links.map((l) => (
        <Link
          key={l.to}
          to={l.to}
          className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
            location.pathname === l.to
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }`}
        >
          {l.icon} {l.label}
        </Link>
      ))}
    </nav>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col">
        <Nav />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/train" element={<Train />} />
            <Route path="/analysis/:sessionId" element={<Analysis />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/drills" element={<Drills />} />
            <Route path="/drill/:drillName" element={<DrillDetail />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
