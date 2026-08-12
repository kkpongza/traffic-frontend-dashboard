import React from 'react';
import { PHASE_LABEL } from '../constants/phases';
import { useCountdown } from '../hooks/useCountdown';
import { IntersectionDiagram } from './IntersectionDiagram';

const PHASE_TO_DIR = { N_GO: 'north', S_GO: 'south', E_GO: 'east', W_GO: 'west' };
const ALL_DIRS = ['north', 'south', 'east', 'west'];

function buildLightStates(phase, signalPhase) {
  const activeDir = PHASE_TO_DIR[phase];
  return Object.fromEntries(
    ALL_DIRS.map((dir) => {
      if (signalPhase === 'allred') return [dir, 'red'];
      if (dir === activeDir) return [dir, signalPhase]; // 'green' or 'yellow'
      return [dir, 'red'];
    })
  );
}

// Next phase preview: always full green for the upcoming direction
function buildNextLightStates(phase) {
  const activeDir = PHASE_TO_DIR[phase];
  return Object.fromEntries(
    ALL_DIRS.map((dir) => [dir, dir === activeDir ? 'green' : 'red'])
  );
}

const styles = {
  wrapper: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  currentCard: (signalPhase) => ({
    background:
      signalPhase === 'yellow' ? '#713f12' :
      signalPhase === 'allred' ? '#450a0a' :
      '#166534',
    border: `1px solid ${
      signalPhase === 'yellow' ? '#ca8a04' :
      signalPhase === 'allred' ? '#ef4444' :
      '#16a34a'
    }`,
    borderRadius: '16px',
    padding: '28px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  }),
  nextCard: {
    background: '#1f1f1f',
    border: '1px solid #2a2a2a',
    borderRadius: '16px',
    padding: '28px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '1rem',
    color: '#888888',
  },
  phaseText: {
    fontSize: '3rem',
    color: '#ffffff',
    fontWeight: 'bold',
    lineHeight: 1.1,
  },
  countdown: (signalPhase) => ({
    fontSize: '3rem',
    fontWeight: 'bold',
    color:
      signalPhase === 'yellow'
        ? '#eab308'
        : signalPhase === 'allred'
        ? '#ef4444'
        : '#22c55e',
    lineHeight: 1.1,
  }),
  unit: {
    fontSize: '1.25rem',
    color: '#888888',
  },
  skipBtn: (disabled) => ({
    marginTop: '12px',
    background: disabled ? '#1f1f1f' : '#27272a',
    border: `1px solid ${disabled ? '#2a2a2a' : '#3f3f46'}`,
    color: disabled ? '#6b7280' : '#ffffff',
    padding: '8px 20px',
    borderRadius: '10px',
    fontSize: '1rem',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontWeight: 'bold',
  }),
};

export default function PhaseInfo({ status, onSkipPhase }) {
  const { remainingSec, signalPhase } = useCountdown(status);
  const [loading, setLoading] = React.useState(false);

  const currentLabel = PHASE_LABEL[status?.currentPhase] ?? status?.currentPhase ?? '–';
  const nextLabel = PHASE_LABEL[status?.nextPhase] ?? status?.nextPhase ?? '–';

  const currentLightStates = buildLightStates(status?.currentPhase, signalPhase);
  const nextLightStates = buildNextLightStates(status?.nextPhase);

  const isTransitioning = signalPhase === 'yellow' || signalPhase === 'allred';
  const isDisabled = isTransitioning || loading;

  async function handleSkip() {
    if (isDisabled || !onSkipPhase) return;
    setLoading(true);
    try {
      await onSkipPhase();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.wrapper}>
      {/* Current Phase */}
      <div style={styles.currentCard(signalPhase)}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={styles.label}>เฟสปัจจุบัน — ไฟเขียว</div>
          <button
            style={styles.skipBtn(isDisabled)}
            onClick={handleSkip}
            disabled={isDisabled}
          >
            {loading ? 'กำลังข้ามเฟส...' : 'ข้ามเฟส (Skip)'}
          </button>
        </div>
        <h1 style={styles.phaseText}>{currentLabel}</h1>
        <div style={{ marginTop: '4px' }}>
          <span style={styles.countdown(signalPhase)}>{remainingSec}</span>
          <span style={styles.unit}> วินาที</span>
        </div>
        <div style={styles.label}>เวลาไฟเขียว: {status?.greenTimeSec ?? '–'} วินาที</div>
        <div style={{ marginTop: '16px' }}>
          <IntersectionDiagram lightStates={currentLightStates} currentPhase={status?.currentPhase} />
        </div>
      </div>

      {/* Next Phase */}
      <div style={styles.nextCard}>
        <div style={styles.label}>เฟสถัดไป</div>
        <h2 style={{ fontSize: '2.5rem', color: '#ffffff', fontWeight: 'bold' }}>
          {nextLabel}
        </h2>
        <div style={{ fontSize: '1rem', color: '#444444' }}>รอคิวถัดไป</div>
        <div style={{ marginTop: '16px' }}>
          <IntersectionDiagram lightStates={nextLightStates} />
        </div>
      </div>
    </div>
  );
}
