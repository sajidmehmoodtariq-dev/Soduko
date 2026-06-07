import styles from './PlayerControls.module.css'

export default function PlayerControls({
  isPlaying,
  onPlayPause,
  onStepBack,
  onStepForward,
  onReset,
  onJumpEnd,
  visSpeed,
  onSpeedChange,
  currentStep,
  totalSteps,
}) {
  return (
    <div className={styles.playerBar}>
      <div className={styles.controls}>
        <button className={styles.iconBtn} onClick={onReset} title="Reset" disabled={currentStep === 0}>
          ⏮
        </button>
        <button className={styles.iconBtn} onClick={onStepBack} title="Step Back" disabled={currentStep === 0}>
          ⏪
        </button>
        <button className={`${styles.iconBtn} ${styles.playBtn}`} onClick={onPlayPause} title={isPlaying ? "Pause" : "Play"} disabled={currentStep >= totalSteps}>
          {isPlaying ? '⏸' : '⏯'}
        </button>
        <button className={styles.iconBtn} onClick={onStepForward} title="Step Forward" disabled={currentStep >= totalSteps}>
          ⏩
        </button>
        <button className={styles.iconBtn} onClick={onJumpEnd} title="Jump to End" disabled={currentStep >= totalSteps}>
          ⏭
        </button>
      </div>

      <div className={styles.speedControl}>
        <span className={styles.label}>Speed:</span>
        <div className={styles.speedToggles}>
          <button 
            className={`${styles.speedBtn} ${visSpeed === 'slow' ? styles.active : ''}`}
            onClick={() => onSpeedChange('slow')}
          >
            Slow
          </button>
          <button 
            className={`${styles.speedBtn} ${visSpeed === 'medium' ? styles.active : ''}`}
            onClick={() => onSpeedChange('medium')}
          >
            Med
          </button>
          <button 
            className={`${styles.speedBtn} ${visSpeed === 'fast' ? styles.active : ''}`}
            onClick={() => onSpeedChange('fast')}
          >
            Fast
          </button>
        </div>
      </div>

      <div className={styles.counter}>
        Step {currentStep} / {totalSteps}
      </div>
    </div>
  )
}
