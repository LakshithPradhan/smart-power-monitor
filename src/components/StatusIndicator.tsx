import React from 'react';

interface StatusIndicatorProps {
  currentValue: number | null;
  threshold: number;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ currentValue, threshold }) => {
  if (currentValue === null) {
    return (
      <div className="status-pill">
        <div className="status-dot" style={{ backgroundColor: '#8B949E' }}></div>
        <span>Waiting for data...</span>
      </div>
    );
  }

  const isAlert = currentValue > threshold;

  return (
    <div className="status-pill" style={{ borderColor: isAlert ? 'rgba(255, 59, 48, 0.3)' : 'rgba(0, 255, 157, 0.3)' }}>
      <div className={`status-dot ${isAlert ? 'status-alert' : 'status-normal'}`}></div>
      <span style={{ color: isAlert ? 'var(--accent-red)' : 'var(--text-primary)' }}>
        {isAlert ? 'Threshold Exceeded!' : 'System Normal'}
      </span>
      <span style={{ marginLeft: '1rem', fontWeight: 700, fontSize: '1.2rem', color: isAlert ? 'var(--accent-red)' : 'var(--accent-neon)' }}>
        {currentValue} kW
      </span>
    </div>
  );
};
