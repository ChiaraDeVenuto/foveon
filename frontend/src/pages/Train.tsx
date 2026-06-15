import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import type { SpeedResult, PeripheralResult, RSVPResult } from '../types'

type Mode = 'select' | 'speed' | 'peripheral' | 'rsvp' | 'peripheral-play' | 'rsvp-play'
type Phase = 'idle' | 'reading' | 'quiz' | 'result'

function genId() { return Math.random().toString(36).slice(2, 10) }

const SAMPLE_TEXTS = [
  { id: 't1', title: 'The History of Reading', words: 180, content: 'Reading is a complex cognitive process that has evolved over thousands of years. From ancient Sumerian cuneiform tablets to modern digital screens, the way humans consume text has transformed dramatically. The invention of the printing press by Johannes Gutenberg in the 15th century revolutionized access to written material. Before Gutenberg, books were rare and expensive, hand-copied by scribes in monasteries. The printing press made books affordable and accessible to the masses. This democratization of knowledge fueled the Renaissance, the Scientific Revolution, and ultimately the modern world. Today, we read more than ever before, but our reading habits have changed. We skim, scan, and scroll through endless streams of information. Understanding how we read is the first step to reading better.' },
  { id: 't2', title: 'How Memory Works', words: 165, content: 'Human memory is not a single thing but a collection of systems that work together. The three main types are sensory memory, short-term memory, and long-term memory. Sensory memory holds information from our senses for just a fraction of a second. Short-term memory, also called working memory, can hold about seven items for around twenty seconds. Long-term memory has virtually unlimited capacity and can store information for a lifetime. Memory is not like a recording. It is reconstructive. Every time we recall something, we rebuild it from fragments, which is why memories can change over time. The hippocampus plays a crucial role in forming new memories, while different types of memories are stored in different parts of the brain.' },
  { id: 't3', title: 'The Science of Speed', words: 155, content: 'Speed reading is not about skimming or skipping words. It is about training your brain and eyes to process text more efficiently. The average adult reads at about 200 to 250 words per minute. With proper training, most people can double or triple that rate while maintaining good comprehension. The key techniques include eliminating subvocalization, expanding peripheral vision, and reducing fixations per line. Subvocalization is the inner voice that says each word as you read. It limits your reading speed to speaking speed, about 150 words per minute. By training your brain to recognize words visually instead of phonetically, you can read much faster. Peripheral vision training helps you see and process multiple words at once.' },
]

const RSVP_TEXTS = [
  'Speed reading is the ability to read faster while maintaining comprehension. The average adult reads at 200-250 words per minute. With training you can reach 400-600 wpm.',
  'Peripheral vision plays a key role in reading efficiency. Most readers only use their foveal vision. Training peripheral awareness can double reading speed without losing comprehension.',
  'Subvocalization is the inner voice that says words as you read. It limits speed to speaking pace. Eliminating it through practice allows much faster reading rates.',
]

const QUESTIONS: Record<string, { q: string; options: string[]; correct: number }[]> = {
  t1: [
    { q: 'What revolutionized access to written material?', options: ['The internet', 'The printing press', 'Libraries', 'Schools'], correct: 1 },
    { q: 'Who invented the printing press?', options: ['Isaac Newton', 'Leonardo da Vinci', 'Johannes Gutenberg', 'William Shakespeare'], correct: 2 },
    { q: 'Before the printing press, books were copied by whom?', options: ['Teachers', 'Monks', 'Printers', 'Scholars'], correct: 1 },
  ],
  t2: [
    { q: 'How many main types of memory are there?', options: ['Two', 'Three', 'Four', 'Five'], correct: 1 },
    { q: 'Short-term memory can hold about how many items?', options: ['Three', 'Seven', 'Twelve', 'Twenty'], correct: 1 },
    { q: 'Which brain part plays a crucial role in forming new memories?', options: ['Amygdala', 'Cerebellum', 'Hippocampus', 'Brain stem'], correct: 2 },
  ],
  t3: [
    { q: 'What is the average adult reading speed?', options: ['100-150 wpm', '200-250 wpm', '300-350 wpm', '400-450 wpm'], correct: 1 },
    { q: 'What limits reading speed to speaking speed?', options: ['Eye movement', 'Subvocalization', 'Peripheral vision', 'Text complexity'], correct: 1 },
    { q: 'What key technique helps eliminate the inner voice?', options: ['Skimming', 'Visual recognition training', 'Taking notes', 'Reading aloud'], correct: 1 },
  ],
}

const QUESTION_RSVP: Record<number, { q: string; options: string[]; correct: number }[]> = {
  0: [
    { q: 'What is the average adult reading speed mentioned?', options: ['150-200 wpm', '200-250 wpm', '300-350 wpm', '400-500 wpm'], correct: 1 },
  ],
  1: [
    { q: 'What does peripheral awareness training help you do?', options: ['Read slower', 'Double reading speed', 'Memorize better', 'Type faster'], correct: 1 },
  ],
  2: [
    { q: 'What limits reading speed to speaking pace?', options: ['Eye fatigue', 'Subvocalization', 'Text difficulty', 'Font size'], correct: 1 },
  ],
}

export default function Train() {
  const navigate = useNavigate()
  const [sessionId] = useState(genId)
  const [mode, setMode] = useState<Mode>('select')

  function onDone(sessionId: string) {
    navigate(`/analysis/${sessionId}`)
  }

  if (mode === 'select') {
    return <ModeSelector onSelect={(m) => setMode(m)} />
  }
  if (mode === 'speed') {
    return <SpeedTest sessionId={sessionId} onDone={() => onDone(sessionId)} />
  }
  if (mode === 'peripheral' || mode === 'peripheral-play') {
    return <PeripheralVision sessionId={sessionId} onDone={() => onDone(sessionId)} mode={mode} onModeChange={setMode} />
  }
  if (mode === 'rsvp' || mode === 'rsvp-play') {
    return <RSVPMode sessionId={sessionId} onDone={() => onDone(sessionId)} mode={mode} onModeChange={setMode} />
  }
  return null
}

function ModeSelector({ onSelect }: { onSelect: (m: Mode) => void }) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6">⚡ Choose Your Training</h2>
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <button onClick={() => onSelect('speed')} className="bg-gray-900 border border-gray-800 hover:border-blue-600 rounded-xl p-6 text-left transition-all">
          <div className="text-3xl mb-2">📊</div>
          <h3 className="font-semibold mb-1">Speed Test</h3>
          <p className="text-sm text-gray-400">Measure baseline WPM and comprehension</p>
          <div className="text-xs text-gray-500 mt-2">2-3 min</div>
        </button>
        <button onClick={() => onSelect('peripheral')} className="bg-gray-900 border border-gray-800 hover:border-blue-600 rounded-xl p-6 text-left transition-all">
          <div className="text-3xl mb-2">👁️</div>
          <h3 className="font-semibold mb-1">Peripheral Vision</h3>
          <p className="text-sm text-gray-400">Expand your visual span like Air Force pilots</p>
          <div className="text-xs text-gray-500 mt-2">3-5 min</div>
        </button>
        <button onClick={() => onSelect('rsvp')} className="bg-gray-900 border border-gray-800 hover:border-blue-600 rounded-xl p-6 text-left transition-all">
          <div className="text-3xl mb-2">🚀</div>
          <h3 className="font-semibold mb-1">RSVP Mode</h3>
          <p className="text-sm text-gray-400">Flash words at controlled speeds — eliminate eye movement</p>
          <div className="text-xs text-gray-500 mt-2">2-4 min</div>
        </button>
      </div>
      <div className="text-center">
        <button onClick={() => onSelect('speed')} className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold transition-colors glow-blue">
          Start with Speed Test
        </button>
      </div>
    </div>
  )
}

function SpeedTest({ sessionId, onDone }: { sessionId: string; onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [textIdx] = useState(() => Math.floor(Math.random() * SAMPLE_TEXTS.length))
  const [startTime, setStartTime] = useState(0)
  const [endTime, setEndTime] = useState(0)
  const [quizAnswers, setQuizAnswers] = useState<number[]>([])
  const [results, setResults] = useState<SpeedResult[]>([])
  const contentRef = useRef<HTMLDivElement>(null)

  const text = SAMPLE_TEXTS[textIdx]
  const questions = QUESTIONS[text.id]

  const startReading = () => {
    setPhase('reading')
    setStartTime(Date.now())
  }

  const finishReading = () => {
    setPhase('quiz')
    setEndTime(Date.now())
    setQuizAnswers(new Array(questions.length).fill(-1))
  }

  const submitQuiz = () => {
    const correct = quizAnswers.filter((a, i) => a === questions[i].correct).length
    const comprehension = correct / questions.length
    const readingTime = (endTime - startTime) / 1000
    const wpm = Math.round((text.words / readingTime) * 60)

    const result: SpeedResult = {
      session_id: sessionId, text_id: text.id, word_count: text.words,
      reading_time_s: readingTime, wpm, comprehension_score: comprehension, regressions: 0,
    }
    api.submitSpeed(result).catch(() => {})
    setResults((r) => [...r, result])
    setPhase('result')
  }

  const finish = async () => {
    const session = {
      session_id: sessionId, speed_results: results, peripheral_results: [],
      rsvp_results: [], avg_wpm: results[0]?.wpm ?? 0,
      avg_comprehension: results[0]?.comprehension_score ?? 0, total_exercises: results.length,
    }
    await api.runAnalysis(session).catch(() => {})
    onDone()
  }

  if (phase === 'idle') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold mb-2">📊 Speed Reading Test</h2>
        <p className="text-gray-400 mb-6">Read the passage at your natural speed, then answer comprehension questions.</p>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6 text-left text-sm text-gray-400">
          <div className="font-medium text-gray-300 mb-1">{text.title}</div>
          <p className="text-xs text-gray-500">{text.words} words — click start when ready</p>
        </div>
        <button onClick={startReading} className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-lg font-semibold transition-colors glow-blue">
          Start Reading
        </button>
      </div>
    )
  }

  if (phase === 'reading') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{text.title}</h2>
          <button onClick={finishReading} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-sm font-medium transition-colors">
            Done Reading
          </button>
        </div>
        <div ref={contentRef} className="bg-gray-900 border border-gray-800 rounded-xl p-6 leading-relaxed text-gray-300 text-lg">
          {text.content}
        </div>
      </div>
    )
  }

  if (phase === 'quiz') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h2 className="text-xl font-bold mb-6">📝 Comprehension Check</h2>
        {questions.map((q, i) => (
          <div key={i} className="mb-6">
            <p className="font-medium mb-2">{q.q}</p>
            <div className="space-y-1.5">
              {q.options.map((opt, j) => (
                <button
                  key={j}
                  onClick={() => {
                    const next = [...quizAnswers]; next[i] = j; setQuizAnswers(next)
                  }}
                  className={`block w-full text-left px-4 py-2 rounded-lg text-sm border transition-colors ${
                    quizAnswers[i] === j
                      ? 'border-blue-500 bg-blue-900/30 text-blue-300'
                      : 'border-gray-700 bg-gray-900 text-gray-400 hover:border-gray-600'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
        <button
          onClick={submitQuiz}
          disabled={quizAnswers.includes(-1)}
          className="px-6 py-2 bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg font-medium transition-colors"
        >
          Submit Answers
        </button>
      </div>
    )
  }

  if (phase === 'result' && results.length > 0) {
    const r = results[0]
    return (
      <div className="max-w-lg mx-auto px-4 py-8 text-center">
        <div className="text-4xl mb-4">📊</div>
        <h2 className="text-2xl font-bold mb-4">Results</h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="text-sm text-gray-400">Speed</div>
            <div className="text-3xl font-bold text-blue-400">{r.wpm}</div>
            <div className="text-xs text-gray-500">words/min</div>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="text-sm text-gray-400">Comprehension</div>
            <div className="text-3xl font-bold text-green-400">{Math.round(r.comprehension_score * 100)}%</div>
            <div className="text-xs text-gray-500">{r.word_count} words in {r.reading_time_s.toFixed(0)}s</div>
          </div>
        </div>
        <div className="flex gap-3 justify-center">
          <button onClick={finish} className="px-6 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg font-medium transition-colors">
            Get Full Analysis →
          </button>
          <button onClick={() => setPhase('idle')} className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium transition-colors">
            Retry
          </button>
        </div>
      </div>
    )
  }

  return null
}

function PeripheralVision({ sessionId, onDone, mode, onModeChange }: {
  sessionId: string; onDone: () => void; mode: Mode; onModeChange: (m: Mode) => void
}) {
  const [results, setResults] = useState<PeripheralResult[]>([])
  const resultsRef = useRef<PeripheralResult[]>([])
  const [phase, setPhase] = useState<'info' | 'play' | 'result'>('info')
  const [distance, setDistance] = useState(40)
  const [side, setSide] = useState<'left' | 'right'>('left')
  const [word, setWord] = useState('')
  const [showWord, setShowWord] = useState(false)
  const [round, setRound] = useState(0)
  const MAX_ROUNDS = 10
  const [responseTime, setResponseTime] = useState(0)

  const WORDS = ['CAT', 'DOG', 'SUN', 'BIG', 'HAT', 'RED', 'CUP', 'TOP', 'BED', 'FUN', 'MAP', 'SKY', 'FAR', 'NEW', 'GET']

  function startGame() {
    setPhase('play')
    setDistance(40)
    setRound(0)
    setResults([])
    resultsRef.current = []
  }

  function showNext() {
    const wordIdx = Math.floor(Math.random() * WORDS.length)
    const s = Math.random() > 0.5 ? 'left' : 'right'
    setWord(WORDS[wordIdx])
    setSide(s)
    setShowWord(true)
    setResponseTime(Date.now())
    setTimeout(() => {
      setShowWord(false)
      setPhase('result')
    }, 300)
  }

  useEffect(() => {
    if (phase === 'play' && round < MAX_ROUNDS) {
      const timer = setTimeout(showNext, 500)
      return () => clearTimeout(timer)
    }
  }, [phase, round])

  function handleAnswer(correct: boolean) {
    const response = Date.now() - responseTime
    const periphResult: PeripheralResult = { session_id: sessionId, distance_px: distance, side, correct, response_time_ms: response }
    api.submitPeripheral(periphResult).catch(() => {})
    resultsRef.current = [...resultsRef.current, periphResult]
    setResults(resultsRef.current)
    const next = round + 1
    if (next >= MAX_ROUNDS) {
      finishGame(resultsRef.current)
    } else {
      setRound(next)
      if (correct && round % 3 === 0 && distance < 120) setDistance((d) => d + 20)
    }
    setPhase('play')
  }

  async function finishGame(allResults: PeripheralResult[]) {
    const correct = allResults.filter((r) => r.correct).length
    const pct = allResults.length > 0 ? (correct / allResults.length) * 100 : 0
    setPhase('info')
    onModeChange('peripheral')
    if (allResults.length >= 3) {
      const session = {
        session_id: sessionId, speed_results: [], peripheral_results: allResults,
        rsvp_results: [], avg_wpm: 0, avg_comprehension: pct / 100, total_exercises: allResults.length,
      }
      await api.runAnalysis(session).catch(() => {})
      onDone()
    }
  }

  if (phase === 'info') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold mb-2">👁️ Peripheral Vision Training</h2>
        <p className="text-gray-400 mb-6">
          Used by US Air Force pilots to expand situational awareness. 
          Words will flash briefly to the left and right of center. 
          Identify them WITHOUT moving your eyes.
        </p>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6 text-left text-sm text-gray-400">
          <div className="font-medium text-gray-300 mb-2">📋 How it works:</div>
          <ul className="space-y-1">
            <li>• Fix your eyes on the <strong className="text-gray-200">center +</strong> at all times</li>
            <li>• Words flash briefly to the left or right</li>
            <li>• Click the side where you saw the word</li>
            <li>• Distance increases as you improve</li>
            <li>• {MAX_ROUNDS} rounds per session</li>
          </ul>
        </div>
        <button onClick={startGame} className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-lg font-semibold transition-colors glow-blue">
          Start Training
        </button>
      </div>
    )
  }

  if (phase === 'play' && !showWord) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <div className="flex items-center justify-center gap-1 text-4xl mb-6">
          <div className="w-16 h-16 flex items-center justify-center text-gray-400 text-2xl">{'<'}</div>
          <div className="w-16 h-16 flex items-center justify-center text-blue-400 text-3xl font-bold">+</div>
          <div className="w-16 h-16 flex items-center justify-center text-gray-400 text-2xl">{'>'}</div>
        </div>
        <p className="text-gray-500 mb-8">Round {round + 1}/{MAX_ROUNDS} — Distance: {distance}px</p>
        <p className="text-gray-600 text-sm">Preparing...</p>
      </div>
    )
  }

  if (phase === 'play' && showWord) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <p className="text-gray-500 mb-6">Which side did you see the word?</p>
        <div className="relative flex items-center justify-center min-h-[120px] mb-8">
          <div style={{ position: 'absolute', left: `calc(50% - ${distance * (side === 'left' ? 1.5 : 0)}px - 40px)` }}>
            {side === 'left' && <span className="text-2xl font-bold text-white">{word}</span>}
          </div>
          <div className="text-3xl text-blue-400 font-bold">+</div>
          <div style={{ position: 'absolute', left: `calc(50% + ${distance * (side === 'right' ? 1.5 : 0)}px + 20px)` }}>
            {side === 'right' && <span className="text-2xl font-bold text-white">{word}</span>}
          </div>
        </div>
        <div className="flex gap-4 justify-center">
          <button onClick={() => handleAnswer(side === 'left')} className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium text-lg">← Left</button>
          <button onClick={() => handleAnswer(side === 'right')} className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium text-lg">Right →</button>
        </div>
      </div>
    )
  }

  return null
}

function RSVPMode({ sessionId, onDone, mode, onModeChange }: {
  sessionId: string; onDone: () => void; mode: Mode; onModeChange: (m: Mode) => void
}) {
  const [phase, setPhase] = useState<'info' | 'play' | 'quiz' | 'done'>('info')
  const [speed, setSpeed] = useState(300)
  const [wordIdx, setWordIdx] = useState(0)
  const [textIdx] = useState(() => Math.floor(Math.random() * RSVP_TEXTS.length))
  const [quizAnswers, setQuizAnswers] = useState<number[]>([])
  const [startTime, setStartTime] = useState(0)
  const [result, setResult] = useState<RSVPResult | null>(null)

  const words = RSVP_TEXTS[textIdx].split(' ')
  const questions = QUESTION_RSVP[textIdx]

  function startRSVP() {
    setPhase('play')
    setWordIdx(0)
    setStartTime(Date.now())
  }

  useEffect(() => {
    if (phase === 'play' && wordIdx < words.length) {
      const delay = Math.max(100, 60000 / speed)
      const timer = setTimeout(() => setWordIdx((i) => i + 1), delay)
      return () => clearTimeout(timer)
    }
    if (phase === 'play' && wordIdx >= words.length) {
      setPhase('quiz')
      setQuizAnswers(new Array(questions.length).fill(-1))
    }
  }, [phase, wordIdx, speed, words.length, questions.length])

  async function submitQuiz() {
    const correct = quizAnswers.filter((a, i) => a === questions[i].correct).length
    const comprehension = correct / questions.length
    const elapsed = (Date.now() - startTime) / 1000
    const wpm = Math.round((words.length / elapsed) * 60)

    const r: RSVPResult = { session_id: sessionId, words_count: words.length, speed_wpm: speed, comprehension_score: comprehension }
    await api.submitRSVP(r).catch(() => {})

    const session = {
      session_id: sessionId, speed_results: [], peripheral_results: [],
      rsvp_results: [r], avg_wpm: speed, avg_comprehension: comprehension, total_exercises: 1,
    }
    await api.runAnalysis(session).catch(() => {})

    setResult(r)
    setPhase('done')
  }

  if (phase === 'info') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold mb-2">🚀 RSVP Mode</h2>
        <p className="text-gray-400 mb-4">Rapid Serial Visual Presentation — words flash one at a time. Trains your brain to process text faster.</p>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6 text-left text-sm text-gray-400">
          <div className="font-medium text-gray-300 mb-2">Speed: {speed} wpm</div>
          <input type="range" min={100} max={800} step={50} value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-full accent-blue-500" />
          <div className="flex justify-between text-xs text-gray-600 mt-1">
            <span>Slow (100)</span><span>Fast (800)</span>
          </div>
        </div>
        <button onClick={startRSVP} className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-lg font-semibold transition-colors glow-blue">
          Start RSVP
        </button>
      </div>
    )
  }

  if (phase === 'play') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="text-3xl font-bold min-h-[80px] flex items-center justify-center"
             style={{ color: wordIdx < words.length ? '#e5e7eb' : '#6b7280' }}>
          {wordIdx < words.length ? words[wordIdx] : 'Done!'}
        </div>
        <p className="text-gray-600 text-sm mt-8">{wordIdx}/{words.length} words · {speed} wpm</p>
      </div>
    )
  }

  if (phase === 'quiz') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h2 className="text-xl font-bold mb-6">📝 Quick Check</h2>
        {questions.map((q, i) => (
          <div key={i} className="mb-6">
            <p className="font-medium mb-2">{q.q}</p>
            <div className="space-y-1.5">
              {q.options.map((opt, j) => (
                <button key={j}
                  onClick={() => { const n = [...quizAnswers]; n[i] = j; setQuizAnswers(n) }}
                  className={`block w-full text-left px-4 py-2 rounded-lg text-sm border transition-colors ${
                    quizAnswers[i] === j ? 'border-blue-500 bg-blue-900/30 text-blue-300' : 'border-gray-700 bg-gray-900 text-gray-400 hover:border-gray-600'
                  }`}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
        <button onClick={submitQuiz} disabled={quizAnswers.includes(-1)}
          className="px-6 py-2 bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg font-medium transition-colors">
          Submit
        </button>
      </div>
    )
  }

  if (phase === 'done' && result) {
    return (
      <div className="max-w-lg mx-auto px-4 py-8 text-center">
        <div className="text-4xl mb-4">🚀</div>
        <h2 className="text-2xl font-bold mb-4">RSVP Complete</h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="text-sm text-gray-400">Speed</div>
            <div className="text-3xl font-bold text-blue-400">{result.speed_wpm}</div>
            <div className="text-xs text-gray-500">wpm</div>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="text-sm text-gray-400">Comprehension</div>
            <div className="text-3xl font-bold text-green-400">{Math.round(result.comprehension_score * 100)}%</div>
            <div className="text-xs text-gray-500">{result.words_count} words</div>
          </div>
        </div>
        <div className="flex gap-3 justify-center">
          <button onClick={() => onDone()} className="px-6 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg font-medium transition-colors">
            Get Analysis →
          </button>
          <button onClick={() => setPhase('info')} className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium transition-colors">
            Retry
          </button>
        </div>
      </div>
    )
  }

  return null
}
