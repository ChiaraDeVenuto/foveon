import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api/client'
import type { Drill } from '../types'

type DrillType = 'peripheral' | 'rsvp' | 'chunking' | 'unknown'

function detectDrillType(name: string): DrillType {
  const n = name.toLowerCase()
  if (n.includes('peripheral')) return 'peripheral'
  if (n.includes('rsvp') || n.includes('speed step')) return 'rsvp'
  if (n.includes('chunking') || n.includes('pacer')) return 'chunking'
  return 'unknown'
}

export default function DrillDetail() {
  const { drillName } = useParams<{ drillName: string }>()
  const [drill, setDrill] = useState<Drill | null>(null)
  const [loading, setLoading] = useState(true)
  const [phase, setPhase] = useState<'overview' | 'exercise' | 'complete'>('overview')
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!drillName) return
    const name = decodeURIComponent(drillName)
    api.getDrills().then((d) => {
      const found = (d?.drills ?? []).find(
        (dd: Drill) => dd.name.toLowerCase() === name.toLowerCase()
      )
      if (found) setDrill(found)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [drillName])

  function startExercise() {
    setPhase('exercise')
    setElapsed(0)
    timerRef.current = setInterval(() => {
      setElapsed((s) => s + 1)
    }, 1000)
  }

  function finishExercise() {
    if (timerRef.current) clearInterval(timerRef.current)
    setPhase('complete')
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-8 h-8 border-t-2 border-blue-500 rounded-full mx-auto"></div>
      </div>
    )
  }

  if (!drill) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-4xl mb-4">🔍</div>
        <h2 className="text-xl font-bold mb-2">Drill Not Found</h2>
        <p className="text-gray-400 mb-6">The drill "{drillName}" was not found.</p>
        <Link to="/drills" className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium">
          Back to Drills
        </Link>
      </div>
    )
  }

  if (phase === 'complete') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold mb-2">{drill.name} — Complete!</h2>
        <p className="text-gray-400 mb-6">Duration: {formatTime(elapsed)}</p>
        <div className="flex gap-3 justify-center">
          <button onClick={startExercise} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium">
            Redo
          </button>
          <Link to="/drills" className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium">
            Back to Drills
          </Link>
        </div>
      </div>
    )
  }

  if (phase === 'overview') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link to="/drills" className="text-sm text-gray-500 hover:text-gray-300 mb-4 inline-block">← Back to Drills</Link>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold mb-1">{drill.name}</h2>
              <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${
                drill.difficulty === 'Easy' ? 'bg-green-900/50 text-green-300' :
                drill.difficulty === 'Medium' ? 'bg-yellow-900/50 text-yellow-300' :
                'bg-red-900/50 text-red-300'
              }`}>{drill.difficulty}</span>
            </div>
            <span className="text-sm px-2 py-1 rounded-full bg-purple-900/50 text-purple-300">{drill.duration_minutes} min</span>
          </div>
          <p className="text-gray-400 mb-4">{drill.description}</p>
          <div className="text-sm text-gray-500 mb-6">Goal: {drill.goal}</div>
          <button onClick={startExercise} className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold text-lg transition-colors glow-blue">
            Start Exercise
          </button>
        </div>
      </div>
    )
  }

  const dtype = detectDrillType(drill.name)
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">{drill.name}</h2>
        <div className="text-lg font-mono text-blue-400">{formatTime(elapsed)}</div>
      </div>
      {dtype === 'peripheral' ? (
        <PeripheralExercise onComplete={finishExercise} />
      ) : dtype === 'rsvp' ? (
        <RSVPExercise onComplete={finishExercise} />
      ) : dtype === 'chunking' ? (
        <ChunkingExercise onComplete={finishExercise} />
      ) : (
        <div className="text-center py-12 text-gray-400">
          Interactive exercise not available for this drill type.
          <button onClick={finishExercise} className="block mx-auto mt-4 px-6 py-2 bg-gray-800 rounded-lg">Mark Complete</button>
        </div>
      )}
    </div>
  )
}

function PeripheralExercise({ onComplete }: { onComplete: () => void }) {
  const LEVELS = [
    { label: 'Close Range', dist: 100, flashMs: 300, rounds: 6 },
    { label: 'Mid Range', dist: 200, flashMs: 200, rounds: 8 },
    { label: 'Wide Range', dist: 350, flashMs: 150, rounds: 10 },
    { label: 'Extreme', dist: 500, flashMs: 100, rounds: 10 },
  ]
  const WORDS = ['CAT', 'DOG', 'SUN', 'BIG', 'HAT', 'RED', 'CUP', 'TOP', 'BED', 'FUN', 'MAP', 'SKY', 'FAR', 'NEW', 'GET']

  const [unlocked, setUnlocked] = useState(0)
  const [completed, setCompleted] = useState<boolean[]>(new Array(LEVELS.length).fill(false))
  const [phase, setPhase] = useState<'menu' | 'ready' | 'show' | 'side' | 'type' | 'result'>('menu')
  const [currentLevel, setCurrentLevel] = useState(0)
  const [word, setWord] = useState('')
  const [side, setSide] = useState<'left' | 'right'>('left')
  const [round, setRound] = useState(0)
  const [scoreSide, setScoreSide] = useState(0)
  const [scoreWord, setScoreWord] = useState(0)
  const [input, setInput] = useState('')
  const [passed, setPassed] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const level = LEVELS[currentLevel]

  function showNext() {
    const w = WORDS[Math.floor(Math.random() * WORDS.length)]
    const s = Math.random() > 0.5 ? 'left' : 'right'
    setWord(w)
    setSide(s)
    setPhase('show')
    setTimeout(() => setPhase('side'), level.flashMs)
  }

  useEffect(() => {
    if (phase === 'side' && inputRef.current) inputRef.current.focus()
  }, [phase])

  useEffect(() => {
    if (phase === 'ready' && round < level.rounds) {
      const t = setTimeout(showNext, 500)
      return () => clearTimeout(t)
    }
    if (phase === 'ready' && round >= level.rounds) {
      const sidePct = round > 0 ? scoreSide / round : 0
      const wordPct = round > 0 ? scoreWord / round : 0
      setPassed(sidePct >= 0.6 || wordPct >= 0.4)
      setPhase('result')
    }
  }, [phase, round])

  function handleSide(guessedSide: 'left' | 'right') {
    if (guessedSide === side) setScoreSide((s) => s + 1)
    setInput('')
    setPhase('type')
  }

  function handleTyped() {
    const guessed = input.trim().toUpperCase()
    if (guessed === word) setScoreWord((s) => s + 1)
    setInput('')
    setRound((r) => r + 1)
    setPhase('ready')
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleTyped()
  }

  function startLevel(lvl: number) {
    setCurrentLevel(lvl)
    setRound(0)
    setScoreSide(0)
    setScoreWord(0)
    setInput('')
    setPassed(false)
    setPhase('ready')
  }

  function nextLevel() {
    const newCompleted = [...completed]
    newCompleted[currentLevel] = true
    setCompleted(newCompleted)
    if (currentLevel + 1 < LEVELS.length) setUnlocked((u) => Math.max(u, currentLevel + 1))
    if (currentLevel + 1 < LEVELS.length) {
      startLevel(currentLevel + 1)
    } else {
      onComplete()
    }
  }

  function retry() {
    startLevel(currentLevel)
  }

  if (phase === 'menu') {
    return (
      <div className="grid gap-3">
        {LEVELS.map((l, i) => {
          const isUnlocked = i <= unlocked
          const isDone = completed[i]
          return (
            <button key={i} disabled={!isUnlocked}
              onClick={() => startLevel(i)}
              className={`flex items-center justify-between px-5 py-4 rounded-xl border transition-all text-left ${
                i === currentLevel && isUnlocked && !isDone
                  ? 'border-blue-500 bg-blue-900/20'
                  : isDone ? 'border-green-700 bg-green-900/10'
                  : isUnlocked ? 'border-gray-700 bg-gray-800 hover:border-blue-600'
                  : 'border-gray-800 bg-gray-900/50 opacity-40'
              }`}
            >
              <div>
                <div className="font-semibold">{l.label}</div>
                <div className="text-sm text-gray-400">{l.dist}px · {l.flashMs}ms · {l.rounds} rounds</div>
              </div>
              <div className="text-lg">{isDone ? '✅' : isUnlocked ? '👁️' : '🔒'}</div>
            </button>
          )
        })}
      </div>
    )
  }

  if (phase === 'result') {
    const sidePct = round > 0 ? Math.round((scoreSide / round) * 100) : 0
    const wordPct = round > 0 ? Math.round((scoreWord / round) * 100) : 0
    const isLast = currentLevel >= LEVELS.length - 1
    return (
      <div className="py-12 text-center">
        <div className="text-4xl mb-4">{passed ? '🎉' : '💪'}</div>
        <h3 className="text-xl font-bold mb-2">{level.label} — {passed ? 'Passed!' : 'Keep Trying'}</h3>
        <div className="flex justify-center gap-6 mb-6">
          <div><div className="text-sm text-gray-500">Side Accuracy</div><div className="text-2xl font-bold text-blue-400">{sidePct}%</div></div>
          <div><div className="text-sm text-gray-500">Word Accuracy</div><div className="text-2xl font-bold text-green-400">{wordPct}%</div></div>
        </div>
        <div className="flex gap-3 justify-center">
          {passed && !isLast && (
            <button onClick={nextLevel} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium">Next Level →</button>
          )}
          <button onClick={retry} className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium">Retry</button>
          {isLast && passed && (
            <button onClick={onComplete} className="px-6 py-2 bg-green-600 hover:bg-green-500 rounded-lg font-medium">Complete Drill ✓</button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="text-center">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-blue-400 font-medium">{level.label}</span>
        <span className="text-xs text-gray-500">Round {round + 1}/{level.rounds} · {level.dist}px · {level.flashMs}ms</span>
      </div>
      <p className="text-xs text-gray-500 mb-4">Fix eyes on <strong className="text-gray-200">+</strong> — identify words in peripheral vision</p>

      {phase === 'ready' && <div className="py-16 text-4xl text-gray-600">+</div>}

      {phase === 'show' && (
        <div className="relative flex items-center justify-center min-h-[200px] py-16 overflow-hidden">
          <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `max(8px, calc(50% - ${level.dist * (side === 'left' ? 2.5 : 0)}px))` }}>
            {side === 'left' && <span className="text-4xl font-black text-white tracking-wide drop-shadow-lg">{word}</span>}
          </div>
          <div className="text-4xl text-blue-400 font-bold z-10 select-none">+</div>
          <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `min(calc(100% - 80px), calc(50% + ${level.dist * (side === 'right' ? 2.5 : 0)}px))` }}>
            {side === 'right' && <span className="text-4xl font-black text-white tracking-wide drop-shadow-lg">{word}</span>}
          </div>
        </div>
      )}

      {phase === 'side' && (
        <div className="py-12">
          <p className="text-gray-400 mb-6">Which side?</p>
          <div className="flex gap-4 justify-center">
            <button onClick={() => handleSide('left')} className="px-8 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl text-lg font-medium">← Left</button>
            <button onClick={() => handleSide('right')} className="px-8 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl text-lg font-medium">Right →</button>
          </div>
        </div>
      )}

      {phase === 'type' && (
        <div className="py-12">
          <p className="text-gray-400 mb-4">What word?</p>
          <div className="flex gap-3 justify-center">
            <input ref={inputRef} type="text" value={input}
              onChange={(e) => setInput(e.target.value.toUpperCase())}
              onKeyDown={handleKey}
              placeholder="Type the word..."
              className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-lg text-center text-white font-bold uppercase tracking-widest w-48 outline-none focus:border-blue-500"
              autoComplete="off" autoFocus />
            <button onClick={handleTyped} disabled={!input.trim()}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 rounded-xl font-medium">Submit</button>
          </div>
        </div>
      )}
    </div>
  )
}

function RSVPExercise({ onComplete }: { onComplete: () => void }) {
  const LEVELS = [
    { label: 'Beginner', wpm: 200 },
    { label: 'Moderate', wpm: 400 },
    { label: 'Proficient', wpm: 600 },
    { label: 'Advanced', wpm: 800 },
    { label: 'Expert', wpm: 1000 },
    { label: 'Master', wpm: 1500 },
    { label: 'Elite', wpm: 2000 },
    { label: 'Legendary', wpm: 3000 },
    { label: 'Max', wpm: 4000 },
  ]
  const TEXTS = [
    'Reading is a complex cognitive process that has evolved over thousands of years. The way humans consume text has transformed dramatically from scrolls to screens.',
    'Speed reading trains your brain and eyes to process text more efficiently. The average adult reads at about two hundred to two hundred fifty words per minute.',
    'Peripheral vision plays a key role in reading efficiency. Training peripheral awareness can double reading speed without losing comprehension or focus.',
    'Subvocalization is the inner voice that says each word as you read. It limits your reading speed to speaking speed about one hundred fifty words per minute.',
    'Eliminating subvocalization allows your brain to process words visually rather than phonetically. This unlocks significantly faster reading speeds.',
  ]

  const [unlocked, setUnlocked] = useState(0)
  const [completed, setCompleted] = useState<boolean[]>(new Array(LEVELS.length).fill(false))
  const [phase, setPhase] = useState<'menu' | 'play' | 'quiz' | 'done'>('menu')
  const [currentLevel, setCurrentLevel] = useState(0)
  const [wordIdx, setWordIdx] = useState(0)
  const [comp, setComp] = useState<boolean | null>(null)

  const text = TEXTS[currentLevel] || TEXTS[0]
  const words = text.split(' ')
  const level = LEVELS[currentLevel]
  const delay = Math.max(15, 60000 / level.wpm)

  useEffect(() => {
    if (phase === 'play' && wordIdx < words.length) {
      const t = setTimeout(() => setWordIdx((i) => i + 1), delay)
      return () => clearTimeout(t)
    }
    if (phase === 'play' && wordIdx >= words.length) {
      setPhase('quiz')
    }
  }, [phase, wordIdx])

  function answer(correct: boolean) {
    setComp(correct)
    const newCompleted = [...completed]
    if (correct) {
      newCompleted[currentLevel] = true
      if (currentLevel + 1 < LEVELS.length) setUnlocked((u) => Math.max(u, currentLevel + 1))
    }
    setCompleted(newCompleted)
    setPhase('done')
  }

  function nextLevel() {
    if (currentLevel + 1 < LEVELS.length) {
      setCurrentLevel((l) => l + 1)
      setWordIdx(0)
      setComp(null)
      setPhase('menu')
    } else {
      onComplete()
    }
  }

  function startLevel(lvl: number) {
    setCurrentLevel(lvl)
    setWordIdx(0)
    setComp(null)
    setPhase('play')
  }

  if (phase === 'menu') {
    return (
      <div>
        <div className="grid gap-3 mb-6">
          {LEVELS.map((l, i) => {
            const isUnlocked = i <= unlocked
            const isDone = completed[i]
            return (
              <button
                key={i}
                disabled={!isUnlocked}
                onClick={() => startLevel(i)}
                className={`flex items-center justify-between px-5 py-4 rounded-xl border transition-all text-left ${
                  i === currentLevel && isUnlocked && !isDone
                    ? 'border-blue-500 bg-blue-900/20'
                    : isDone
                    ? 'border-green-700 bg-green-900/10'
                    : isUnlocked
                    ? 'border-gray-700 bg-gray-800 hover:border-blue-600'
                    : 'border-gray-800 bg-gray-900/50 opacity-40'
                }`}
              >
                <div>
                  <div className="font-semibold">{l.label}</div>
                  <div className="text-sm text-gray-400">{l.wpm} wpm</div>
                </div>
                <div className="text-lg">
                  {isDone ? '✅' : isUnlocked ? `🚀` : '🔒'}
                </div>
              </button>
            )
          })}
        </div>
        {currentLevel > 0 && completed[currentLevel - 1] && !completed[currentLevel] && (
          <p className="text-sm text-gray-500 text-center">Complete {LEVELS[currentLevel].label} to unlock the next level.</p>
        )}
      </div>
    )
  }

  if (phase === 'play') {
    return (
      <div className="text-center">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-blue-400 font-medium">{level.label}</span>
          <span className="text-sm text-gray-500">{level.wpm} wpm · {wordIdx + 1}/{words.length}</span>
        </div>
        <div className="min-h-[120px] flex items-center justify-center py-12">
          <span className="text-3xl font-bold text-gray-100">{words[wordIdx]}</span>
        </div>
      </div>
    )
  }

  if (phase === 'quiz') {
    return (
      <div className="py-12 text-center">
        <p className="text-lg mb-2">Did you understand the passage?</p>
        <p className="text-sm text-gray-500 mb-6">{level.label} — {level.wpm} wpm</p>
        <div className="flex gap-4 justify-center">
          <button onClick={() => answer(true)} className="px-6 py-2 bg-green-700 hover:bg-green-600 rounded-lg font-medium">Yes ✓</button>
          <button onClick={() => answer(false)} className="px-6 py-2 bg-red-700 hover:bg-red-600 rounded-lg font-medium">No ✗</button>
        </div>
      </div>
    )
  }

  if (phase === 'done') {
    const passed = comp === true
    const isLast = currentLevel >= LEVELS.length - 1
    return (
      <div className="py-12 text-center">
        <div className="text-4xl mb-4">{passed ? '🎉' : '💪'}</div>
        <h3 className="text-xl font-bold mb-2">{level.label} — {passed ? 'Passed!' : 'Try Again'}</h3>
        <p className="text-gray-400 mb-6">{level.wpm} wpm · {passed ? 'Comprehension OK' : 'Needs more practice'}</p>
        <div className="flex gap-3 justify-center">
          {passed && !isLast && (
            <button onClick={nextLevel} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium">
              Next Level → {LEVELS[currentLevel + 1].label}
            </button>
          )}
          <button onClick={() => startLevel(currentLevel)} className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium">
            Retry
          </button>
          {isLast && passed && (
            <button onClick={onComplete} className="px-6 py-2 bg-green-600 hover:bg-green-500 rounded-lg font-medium">
              Complete Drill ✓
            </button>
          )}
        </div>
      </div>
    )
  }

  return null
}

function ChunkingExercise({ onComplete }: { onComplete: () => void }) {
  const LEVELS = [
    { label: 'Small Chunks', wordsPerChunk: 2, pauseMs: 700, text: 'Reading is a complex skill. The brain processes words in groups. Training your eyes to see more words per glance takes practice. Start with small groups and expand gradually.' },
    { label: 'Medium Chunks', wordsPerChunk: 4, pauseMs: 500, text: 'Speed reading trains your brain and eyes to process text more efficiently. The average adult reads at about two hundred words per minute. Training your peripheral vision helps you see more words per fixation. This reduces the number of eye movements needed per line.' },
    { label: 'Large Chunks', wordsPerChunk: 6, pauseMs: 350, text: 'Eliminating subvocalization allows your brain to process words visually rather than phonetically. This unlocks significantly faster reading speeds. Your eyes take in groups of words at once reducing the number of fixations per line dramatically. Most readers can double their speed with consistent chunking practice over a few weeks.' },
    { label: 'Full Line', wordsPerChunk: 10, pauseMs: 200, text: 'Advanced readers can take in an entire line in two or three fixations by expanding their visual span. This is the goal of chunking training. The key is to relax your eyes and let your peripheral vision capture the words at the edges of each chunk without trying to focus on every single word individually. With practice this becomes automatic and your reading speed increases significantly while comprehension remains strong.' },
  ]

  const [unlocked, setUnlocked] = useState(0)
  const [completed, setCompleted] = useState<boolean[]>(new Array(LEVELS.length).fill(false))
  const [phase, setPhase] = useState<'menu' | 'play' | 'comprehension' | 'result'>('menu')
  const [currentLevel, setCurrentLevel] = useState(0)
  const [chunkIdx, setChunkIdx] = useState(0)
  const [passed, setPassed] = useState(false)
  const [compAnswer, setCompAnswer] = useState<boolean | null>(null)

  const level = LEVELS[currentLevel]
  const chunks = chunkText(level.text, level.wordsPerChunk)

  function chunkText(text: string, wordsPerChunk: number): string[] {
    const words = text.split(' ')
    const result: string[] = []
    for (let i = 0; i < words.length; i += wordsPerChunk) {
      result.push(words.slice(i, i + wordsPerChunk).join(' '))
    }
    return result
  }

  useEffect(() => {
    if (phase === 'play' && chunkIdx < chunks.length) {
      const delay = level.pauseMs + Math.random() * 200
      const t = setTimeout(() => setChunkIdx((i) => i + 1), delay)
      return () => clearTimeout(t)
    }
    if (phase === 'play' && chunkIdx >= chunks.length) {
      setPhase('comprehension')
    }
  }, [phase, chunkIdx])

  function handleCompAnswer(correct: boolean) {
    setCompAnswer(correct)
    setPassed(correct)
    setPhase('result')
  }

  function startLevel(lvl: number) {
    setCurrentLevel(lvl)
    setChunkIdx(0)
    setCompAnswer(null)
    setPassed(false)
    setPhase('play')
  }

  function nextLevel() {
    const newCompleted = [...completed]
    newCompleted[currentLevel] = true
    setCompleted(newCompleted)
    if (currentLevel + 1 < LEVELS.length) setUnlocked((u) => Math.max(u, currentLevel + 1))
    if (currentLevel + 1 < LEVELS.length) {
      startLevel(currentLevel + 1)
    } else {
      onComplete()
    }
  }

  if (phase === 'menu') {
    return (
      <div className="grid gap-3">
        {LEVELS.map((l, i) => {
          const isUnlocked = i <= unlocked
          const isDone = completed[i]
          return (
            <button key={i} disabled={!isUnlocked}
              onClick={() => startLevel(i)}
              className={`flex items-center justify-between px-5 py-4 rounded-xl border transition-all text-left ${
                i === currentLevel && isUnlocked && !isDone
                  ? 'border-blue-500 bg-blue-900/20'
                  : isDone ? 'border-green-700 bg-green-900/10'
                  : isUnlocked ? 'border-gray-700 bg-gray-800 hover:border-blue-600'
                  : 'border-gray-800 bg-gray-900/50 opacity-40'
              }`}
            >
              <div>
                <div className="font-semibold">{l.label}</div>
                <div className="text-sm text-gray-400">{l.wordsPerChunk} words per chunk · {l.pauseMs}ms</div>
              </div>
              <div className="text-lg">{isDone ? '✅' : isUnlocked ? '📖' : '🔒'}</div>
            </button>
          )
        })}
      </div>
    )
  }

  if (phase === 'result') {
    const isLast = currentLevel >= LEVELS.length - 1
    return (
      <div className="py-12 text-center">
        <div className="text-4xl mb-4">{passed ? '🎉' : '💪'}</div>
        <h3 className="text-xl font-bold mb-2">{level.label} — {passed ? 'Passed!' : 'Keep Trying'}</h3>
        <p className="text-gray-400 mb-6">{level.wordsPerChunk} words per chunk · {chunks.length} chunks</p>
        <div className="flex gap-3 justify-center">
          {passed && !isLast && (
            <button onClick={nextLevel} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium">Next Level →</button>
          )}
          <button onClick={() => startLevel(currentLevel)} className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium">Retry</button>
          {isLast && passed && (
            <button onClick={onComplete} className="px-6 py-2 bg-green-600 hover:bg-green-500 rounded-lg font-medium">Complete Drill ✓</button>
          )}
        </div>
      </div>
    )
  }

  if (phase === 'comprehension') {
    return (
      <div className="py-12 text-center">
        <p className="text-lg mb-2">Did you understand the passage?</p>
        <p className="text-sm text-gray-500 mb-6">{level.label} — {level.wordsPerChunk} words per chunk</p>
        <div className="flex gap-4 justify-center">
          <button onClick={() => handleCompAnswer(true)} className="px-6 py-2 bg-green-700 hover:bg-green-600 rounded-lg font-medium">Yes ✓</button>
          <button onClick={() => handleCompAnswer(false)} className="px-6 py-2 bg-red-700 hover:bg-red-600 rounded-lg font-medium">No ✗</button>
        </div>
      </div>
    )
  }

  return (
    <div className="text-center">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-blue-400 font-medium">{level.label}</span>
        <span className="text-xs text-gray-500">Chunk {Math.min(chunkIdx + 1, chunks.length)}/{chunks.length}</span>
      </div>
      <p className="text-xs text-gray-500 mb-4">Read each <strong className="text-gray-200">highlighted chunk</strong> in one fixation</p>
      <div className="min-h-[120px] flex items-center justify-center py-12">
        {chunkIdx < chunks.length ? (
          <span className="text-3xl font-bold text-blue-300 bg-blue-900/20 px-6 py-3 rounded-xl inline-block transition-all">
            {chunks[chunkIdx]}
          </span>
        ) : (
          <div className="text-4xl">✅</div>
        )}
      </div>
      {chunkIdx < chunks.length && (
        <div className="mt-4 flex justify-center gap-2 flex-wrap max-w-xl mx-auto text-lg text-gray-500">
          {chunks.slice(0, chunkIdx + 1).map((c, i) => (
            <span key={i} className={i === chunkIdx ? 'text-blue-300 font-semibold' : 'text-gray-600'}>
              {i > 0 && '· '}{c.replace(/ /g, '\u00A0')}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
