import styles from './Board.module.css'

export default function Board({
  puzzle, displaySolved, loading,
  playMode, userInput, cellStatus,
  selectedValue, onSelectNumber, onCommitMove,
  visualizeMode, visGrid, visStatus, activeCells,
}) {
  const isEmpty = !puzzle

  return (
    <div className={`${styles.wrapper} ${loading ? styles.pulsing : ''}`}>
      <div className={`${styles.board} ${isEmpty ? styles.ghost : ''}`}>
        {Array.from({ length: 9 }, (_, r) =>
          Array.from({ length: 9 }, (_, c) => {
            const idx    = r * 9 + c
            const rawVal = puzzle ? puzzle[r][c] : 0
            const isClue = rawVal !== 0

            const filledVal  = (!isClue && displaySolved) ? displaySolved[r][c] : null
            const status     = cellStatus?.[r]?.[c]

            const borderClasses = [
              r % 3 === 0 ? styles.bt : '',
              c % 3 === 0 ? styles.bl : '',
              r === 8     ? styles.bb : '',
              c === 8     ? styles.br : '',
            ].filter(Boolean).join(' ')

            const cellClass = [
              styles.cell,
              borderClasses,
              isEmpty    ? styles.ghostCell  : '',
              isClue     ? styles.clueCell   : '',
              filledVal && !visualizeMode ? styles.solvedCell : '',
              status === 'correct' ? styles.correctCell : '',
              status === 'wrong'   ? styles.wrongCell   : '',
            ]

            let display = isClue ? rawVal : (filledVal ?? '')
            
            if (visualizeMode && visGrid) {
              if (!isClue) {
                display = visGrid[r][c] !== 0 ? visGrid[r][c] : ''
              }
              const vStatus = visStatus?.[r]?.[c]
              if (vStatus === 'placed') cellClass.push(styles.placedCell)
              if (vStatus === 'removed') cellClass.push(styles.removedCell)
              
              if (activeCells?.some(ac => ac.r === r && ac.c === c)) {
                cellClass.push(styles.activeCell)
              }
            }

            // ── Play mode: empty cell → clickable tile ──────────
            if (playMode && !isClue && !isEmpty) {
              return (
                <button
                  key={idx}
                  type="button"
                  className={`${cellClass.filter(Boolean).join(' ')} ${styles.playCellButton}`}
                  style={{ '--i': idx }}
                  onClick={() => onCommitMove(r, c)}
                  disabled={selectedValue == null}
                  aria-label={`Row ${r + 1}, column ${c + 1}`}
                  title={selectedValue == null ? 'Select a number first' : 'Place selected number'}
                >
                  <span className={`${styles.playValue} ${status === 'correct' ? styles.playCorrect : ''} ${status === 'wrong' ? styles.playWrong : ''}`}>
                    {userInput?.[r]?.[c] ?? ''}
                  </span>
                </button>
              )
            }

            // ── Normal display cell ────────────────────
            return (
              <div key={idx} className={cellClass.filter(Boolean).join(' ')} style={{ '--i': idx }}>
                {display !== '' && <span className={styles.num}>{display}</span>}
              </div>
            )
          })
        )}
      </div>

      {isEmpty && !loading && (
        <p className={styles.hint}>Select a difficulty and generate a puzzle</p>
      )}

      {playMode && !loading && (
        <div className={styles.padWrap}>
          <p className={styles.hint}>Select a number, then click a cell</p>
          <div className={styles.pad}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(value => (
              <button
                key={value}
                type="button"
                className={`${styles.padBtn} ${selectedValue === value ? styles.padBtnActive : ''} ${value === 0 ? styles.padBtnErase : ''}`}
                onClick={() => onSelectNumber(value)}
              >
                {value === 0 ? 'Erase' : value}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
