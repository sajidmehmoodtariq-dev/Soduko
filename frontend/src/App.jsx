import React, { useState, useCallback, useEffect } from 'react'
import Board from './components/Board'
import Controls from './components/Controls'
import Metrics from './components/Metrics'
import PlayerControls from './components/PlayerControls'
import styles from './App.module.css'

const MISTAKE_LIMITS = {
  easy: 7,
  medium: 5,
  hard: 3,
  expert: 1,
}

const ALGO_ENDPOINTS = {
  backtracking:     '/solve/backtracking',
  forward_checking: '/solve/forward_checking',
  informed:         '/solve/informed',
  local_search:     '/solve/local_search',
  all:              '/solve/all',
}

const ALGO_LABELS = {
  backtracking:     'Backtracking',
  forward_checking: 'Fwd Check',
  informed:         'AC-3 + MRV',
  local_search:     'Simul. Anneal',
}

function emptyGrid() {
  return Array.from({ length: 9 }, () => Array(9).fill(''))
}
function nullGrid() {
  return Array.from({ length: 9 }, () => Array(9).fill(null))
}

export default function App() {
  const [puzzle,       setPuzzle]       = useState(null)
  const [solvedGrid,   setSolvedGrid]   = useState(null)   // canonical answer from /puzzle
  const [difficulty,   setDifficulty]   = useState('easy')
  const [algorithm,    setAlgorithm]    = useState('backtracking')
  const [loading,      setLoading]      = useState(false)
  const [solving,      setSolving]      = useState(false)
  const [error,        setError]        = useState(null)
  const [clues,        setClues]        = useState(0)
  const [displaySolved, setDisplaySolved] = useState(null)
  const [metrics,      setMetrics]      = useState(null)

  // Visualization mode
  const [visualizeMode, setVisualizeMode] = useState(false)
  const [visSteps, setVisSteps] = useState([])
  const [visIndex, setVisIndex] = useState(0)
  const [visSpeed, setVisSpeed] = useState('medium')
  const [isPlaying, setIsPlaying] = useState(false)
  const [visualizing, setVisualizing] = useState(false)

  // Play mode
  const [playMode,    setPlayMode]    = useState(false)
  const [userInput,   setUserInput]   = useState(emptyGrid)
  const [cellStatus,  setCellStatus]  = useState(nullGrid)   // null | 'correct' | 'wrong'
  const [selectedValue, setSelectedValue] = useState(null)
  const [mistakesUsed, setMistakesUsed] = useState(0)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // ── Generate ─────────────────────────────────────
  async function handleGenerate() {
    setLoading(true)
    setError(null)
    setDisplaySolved(null)
    setMetrics(null)
    setPlayMode(false)
    setSelectedValue(null)
    setMistakesUsed(0)
    setUserInput(emptyGrid())
    setCellStatus(nullGrid())
    try {
      const res = await fetch(`/puzzle?difficulty=${difficulty}`)
      if (!res.ok) throw new Error(`Server error ${res.status}`)
      const data = await res.json()
      setPuzzle(data.puzzle)
      setSolvedGrid(data.solved)
      setClues(data.puzzle.flat().filter(v => v !== 0).length)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  // ── Solve ────────────────────────────────────────
  async function handleSolve() {
    if (!puzzle) return
    setSolving(true)
    setError(null)
    setDisplaySolved(null)
    setMetrics(null)
    setPlayMode(false)
    setVisualizeMode(false)
    setIsPlaying(false)
    setVisIndex(0)
    setVisSteps([])
    setSelectedValue(null)
    setCellStatus(nullGrid())
    try {
      const res = await fetch(ALGO_ENDPOINTS[algorithm], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grid: puzzle }),
      })
      if (!res.ok) throw new Error(`Server error ${res.status}`)
      const data = await res.json()

      if (algorithm === 'all') {
        const rows = Object.entries(data).map(([key, val]) => ({
          name:    ALGO_LABELS[key] ?? key,
          success: val.success,
          metrics: val.metrics,
        }))
        setMetrics({ mode: 'all', rows })
        const first = Object.values(data).find(v => v.success && v.solved)
        setDisplaySolved(first?.solved ?? null)
      } else {
        setMetrics({ mode: 'single', success: data.success, metrics: data.metrics })
        setDisplaySolved(data.success ? data.solved : null)
        if (!data.success)
          setError(`Solver did not converge (score: ${data.final_score ?? '—'})`)
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setSolving(false)
    }
  }

  // ── Visualize ────────────────────────────────────
  async function handleVisualize() {
    if (!puzzle) return
    setVisualizing(true)
    setError(null)
    setDisplaySolved(null)
    setMetrics(null)
    setPlayMode(false)
    setVisualizeMode(true)
    setIsPlaying(false)
    setVisIndex(0)
    setVisSteps([])
    try {
      const res = await fetch('/solve/steps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grid: puzzle, algorithm }),
      })
      if (!res.ok) throw new Error(`Server error ${res.status}`)
      const data = await res.json()

      setVisSteps(data.steps || [])
      setMetrics({ mode: 'single', success: data.success, metrics: data.metrics })
      setSolvedGrid(data.solved) // update canonical solved grid
    } catch (e) {
      setError(e.message)
      setVisualizeMode(false)
    } finally {
      setVisualizing(false)
    }
  }

  // ── Visualization Effect ─────────────────────────
  useEffect(() => {
    if (!isPlaying || !visualizeMode || visIndex >= visSteps.length) {
      if (visIndex >= visSteps.length && isPlaying) setIsPlaying(false)
      return
    }

    const intervals = { slow: 500, medium: 150, fast: 30 }
    const ms = intervals[visSpeed] || 150

    const timer = setInterval(() => {
      setVisIndex(prev => {
        if (prev >= visSteps.length - 1) {
          setIsPlaying(false)
          return visSteps.length
        }
        return prev + 1
      })
    }, ms)

    return () => clearInterval(timer)
  }, [isPlaying, visualizeMode, visIndex, visSteps.length, visSpeed])

  // ── Play mode ────────────────────────────────────
  function handlePlay() {
    setError(null)
    setPlayMode(true)
    setVisualizeMode(false)
    setIsPlaying(false)
    setDisplaySolved(null)
    setMetrics(null)
    setSelectedValue(null)
    setMistakesUsed(0)
    setUserInput(emptyGrid())
    setCellStatus(nullGrid())
  }

  function handleStopPlay() {
    setPlayMode(false)
    setSelectedValue(null)
    setCellStatus(nullGrid())
  }

  function handleGiveUp() {
    setDisplaySolved(solvedGrid)
    setPlayMode(false)
    setSelectedValue(null)
    setCellStatus(nullGrid())
  }

  const mistakeLimit = MISTAKE_LIMITS[difficulty] ?? MISTAKE_LIMITS.easy
  const mistakesLeft = Math.max(0, mistakeLimit - mistakesUsed)

  const handleSelectNumber = useCallback((value) => {
    if (!playMode) return
    setSelectedValue(current => current === value ? null : value)
  }, [playMode])

  const handleCommitMove = useCallback((r, c) => {
    if (!playMode || !puzzle || !solvedGrid || selectedValue == null) return
    if (puzzle[r][c] !== 0) return

    if (selectedValue === 0) {
      setUserInput(prev => {
        const next = prev.map(row => [...row])
        next[r][c] = ''
        return next
      })
      setCellStatus(prev => {
        const next = prev.map(row => [...row])
        next[r][c] = null
        return next
      })
      return
    }

    const digit = String(selectedValue)
    const previousValue = userInput[r][c]
    const previousStatus = cellStatus?.[r]?.[c]
    const isCorrect = selectedValue === solvedGrid[r][c]
    const isNewMistake = !isCorrect && (previousValue !== digit || previousStatus !== 'wrong')

    setUserInput(prev => {
      const next = prev.map(row => [...row])
      next[r][c] = digit
      return next
    })
    setCellStatus(prev => {
      const next = prev.map(row => [...row])
      next[r][c] = isCorrect ? 'correct' : 'wrong'
      return next
    })

    if (isNewMistake) {
      const nextMistakes = Math.min(mistakeLimit, mistakesUsed + 1)
      setMistakesUsed(nextMistakes)
      if (nextMistakes >= mistakeLimit) {
        setError('Out of mistakes. The solution has been revealed.')
        setDisplaySolved(solvedGrid)
        setPlayMode(false)
        setSelectedValue(null)
        setCellStatus(nullGrid())
      }
    }
  }, [cellStatus, mistakeLimit, mistakesUsed, playMode, puzzle, selectedValue, solvedGrid, userInput])

  const busy = loading || solving || visualizing

  // Compute visualizer grid state
  let currentVisGrid = null
  let currentVisStatus = null
  let currentActiveCells = []

  if (visualizeMode && puzzle) {
    currentVisGrid = puzzle.map(row => [...row])
    currentVisStatus = nullGrid()

    for (let i = 0; i < visIndex; i++) {
      const step = visSteps[i]
      if (step.action === 'place' || step.action === 'remove') {
        const [r, c] = step.cell
        if (step.action === 'place') {
          currentVisGrid[r][c] = step.value
          currentVisStatus[r][c] = 'placed'
        } else {
          currentVisGrid[r][c] = 0 // removed
          currentVisStatus[r][c] = 'removed'
        }
      } else if (step.action === 'swap') {
        const [r1, c1] = step.cell1
        const [r2, c2] = step.cell2
        const temp = currentVisGrid[r1][c1]
        currentVisGrid[r1][c1] = currentVisGrid[r2][c2]
        currentVisGrid[r2][c2] = temp
        currentVisStatus[r1][c1] = 'placed'
        currentVisStatus[r2][c2] = 'placed'
      }
    }

    if (visIndex > 0 && visIndex <= visSteps.length) {
      const lastStep = visSteps[visIndex - 1]
      if (lastStep.action === 'place' || lastStep.action === 'remove') {
        const [r, c] = lastStep.cell
        currentActiveCells.push({r, c})
      } else if (lastStep.action === 'swap') {
        const [r1, c1] = lastStep.cell1
        const [r2, c2] = lastStep.cell2
        currentActiveCells.push({r: r1, c: c1})
        currentActiveCells.push({r: r2, c: c2})
      }
    }
  }

  return (
    <div className={styles.app}>
      <span className={`${styles.corner} ${styles.tl}`} />
      <span className={`${styles.corner} ${styles.tr}`} />
      <span className={`${styles.corner} ${styles.bl}`} />
      <span className={`${styles.corner} ${styles.br}`} />

      <div className={styles.shell}>
        <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : styles.sidebarCollapsed}`}>
          <button
            type="button"
            className={styles.sidebarToggle}
            onClick={() => setSidebarOpen(open => !open)}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen ? '‹' : '☰'}
          </button>

          <div className={styles.sidebarBody}>
          <Controls
            difficulty={difficulty}
            algorithm={algorithm}
            onDifficultyChange={(d) => { setDifficulty(d); setDisplaySolved(null); setMetrics(null); setPlayMode(false); setSelectedValue(null); setMistakesUsed(0); setError(null) }}
            onAlgorithmChange={setAlgorithm}
            onGenerate={handleGenerate}
            onSolve={handleSolve}
            onVisualize={handleVisualize}
            onPlay={handlePlay}
            onStopPlay={handleStopPlay}
            onGiveUp={handleGiveUp}
            hasPuzzle={!!puzzle}
            playMode={playMode}
            loading={busy}
            solving={solving}
            visualizing={visualizing}
          />

          {visualizeMode && visSteps.length > 0 && (
            <PlayerControls
              isPlaying={isPlaying}
              onPlayPause={() => setIsPlaying(!isPlaying)}
              onStepBack={() => setVisIndex(Math.max(0, visIndex - 1))}
              onStepForward={() => setVisIndex(Math.min(visSteps.length, visIndex + 1))}
              onReset={() => { setVisIndex(0); setIsPlaying(false); }}
              onJumpEnd={() => { setVisIndex(visSteps.length); setIsPlaying(false); }}
              visSpeed={visSpeed}
              onSpeedChange={setVisSpeed}
              currentStep={visIndex}
              totalSteps={visSteps.length}
            />
          )}

          {error && <p className={styles.error}>{error}</p>}
          </div>
        </aside>

        <main className={styles.main} style={{ '--sidebar-offset': sidebarOpen ? '308px' : '64px' }}>
          <header className={styles.pageHeader}>
            <p className={styles.eyebrow}>Algorithm Visualizer</p>
            <h1 className={styles.title}>SUDOKU</h1>
            {puzzle && (
              <p className={styles.meta}>
                <span className={styles.pill}>{difficulty.toUpperCase()}</span>
                <span className={styles.metaDot}>·</span>
                {clues} clues given
                {playMode && <><span className={styles.metaDot}>·</span><span className={styles.mistakePill}>{mistakesLeft} mistakes left</span></>}
                {playMode && <><span className={styles.metaDot}>·</span><span className={styles.playBadge}>PLAY MODE</span></>}
              </p>
            )}
          </header>

          <div className={styles.contentGrid}>
            <section className={styles.gameColumn}>
              <Board
                puzzle={puzzle}
                displaySolved={displaySolved}
                loading={busy}
                playMode={playMode}
                userInput={userInput}
                cellStatus={cellStatus}
                selectedValue={selectedValue}
                onSelectNumber={handleSelectNumber}
                onCommitMove={handleCommitMove}
                visualizeMode={visualizeMode}
                visGrid={currentVisGrid}
                visStatus={currentVisStatus}
                activeCells={currentActiveCells}
              />
            </section>

            <section className={styles.resultsColumn}>
              {metrics && !playMode && <Metrics data={metrics} />}
            </section>
          </div>
        </main>
      </div>

      <footer className={styles.footer}>
        Backtracking · Forward Checking · AC-3 + MRV · Simulated Annealing
      </footer>
    </div>
  )
}
