import styles from './Controls.module.css'

const DIFFICULTIES = [
  { value: 'easy',   label: 'Easy',   sub: '35 clues' },
  { value: 'medium', label: 'Medium', sub: '30 clues' },
  { value: 'hard',   label: 'Hard',   sub: '25 clues' },
  { value: 'expert', label: 'Expert', sub: '20 clues' },
]

const ALGORITHMS = [
  { value: 'backtracking',     label: 'Backtracking'  },
  { value: 'forward_checking', label: 'Fwd Check'     },
  { value: 'informed',         label: 'AC-3 + MRV'    },
  { value: 'local_search',     label: 'Simul. Anneal' },
  { value: 'all',              label: 'Compare All'   },
]

export default function Controls({
  difficulty, algorithm,
  onDifficultyChange, onAlgorithmChange,
  onGenerate, onSolve, onVisualize,
  onPlay, onStopPlay, onGiveUp,
  hasPuzzle, playMode, loading, solving, visualizing,
}) {
  return (
    <div className={styles.controls}>

      {/* ── Difficulty ── */}
      <div className={styles.row}>
        <span className={styles.rowLabel}>Difficulty</span>
        <div className={styles.segmented}>
          {DIFFICULTIES.map(d => (
            <button
              key={d.value}
              className={`${styles.seg} ${difficulty === d.value ? styles.segActive : ''}`}
              onClick={() => onDifficultyChange(d.value)}
              disabled={loading}
            >
              <span className={styles.segLabel}>{d.label}</span>
              <span className={styles.segSub}>{d.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Algorithm ── */}
      <div className={styles.row}>
        <span className={styles.rowLabel}>Algorithm</span>
        <div className={`${styles.segmented} ${styles.algoSeg}`}>
          {ALGORITHMS.map(a => (
            <button
              key={a.value}
              className={[
                styles.seg,
                algorithm === a.value ? styles.segActive : '',
                a.value === 'all' ? styles.segAll : '',
              ].filter(Boolean).join(' ')}
              onClick={() => onAlgorithmChange(a.value)}
              disabled={loading}
            >
              <span className={styles.segLabel}>{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Action buttons ── */}
      {!playMode ? (
        <div className={styles.actions}>
          <button
            className={`${styles.btn} ${styles.generateBtn} ${loading && !solving ? styles.busy : ''}`}
            onClick={onGenerate}
            disabled={loading}
          >
            {loading && !solving
              ? <><Spinner />&nbsp;Generating…</>
              : <><span className={styles.btnIcon}>⊞</span>Generate</>
            }
          </button>

          <button
            className={`${styles.btn} ${styles.solveBtn} ${solving && !visualizing ? styles.busy : ''}`}
            onClick={onSolve}
            disabled={!hasPuzzle || loading || visualizing}
          >
            {solving && !visualizing
              ? <><Spinner blue />&nbsp;Solving…</>
              : <><span className={styles.btnIcon}>▶</span>Solve</>
            }
          </button>

          <button
            className={`${styles.btn} ${styles.solveBtn} ${visualizing ? styles.busy : ''}`}
            onClick={onVisualize}
            disabled={!hasPuzzle || loading || algorithm === 'all' || solving}
          >
            {visualizing
              ? <><Spinner blue />&nbsp;Visualizing…</>
              : <><span className={styles.btnIcon}>👁</span>Visualize</>
            }
          </button>

          <button
            className={`${styles.btn} ${styles.playBtn}`}
            onClick={onPlay}
            disabled={!hasPuzzle || loading || solving || visualizing}
          >
            <span className={styles.btnIcon}>✎</span>Play
          </button>
        </div>
      ) : (
        <div className={`${styles.actions} ${styles.playActions}`}>
          <button
            className={`${styles.btn} ${styles.giveUpBtn}`}
            onClick={onGiveUp}
            disabled={loading}
          >
            <span className={styles.btnIcon}>⚑</span>Give Up
          </button>
          <button
            className={`${styles.btn} ${styles.stopBtn}`}
            onClick={onStopPlay}
            disabled={loading}
          >
            <span className={styles.btnIcon}>✕</span>Stop
          </button>
        </div>
      )}
    </div>
  )
}

function Spinner({ blue }) {
  return <span className={`${styles.spinner} ${blue ? styles.spinnerBlue : ''}`} />
}
