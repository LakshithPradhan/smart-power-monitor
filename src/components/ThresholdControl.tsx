import React from 'react';
import { Settings } from 'lucide-react';

interface ThresholdControlProps {
  threshold: string;
  setThreshold: (val: string) => void;
}

export const ThresholdControl: React.FC<ThresholdControlProps> = ({ threshold, setThreshold }) => {
  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', borderBottom: '1px solid var(--panel-border)', paddingBottom: '1rem' }}>
        <Settings size={20} color="var(--accent-neon)" />
        <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Settings</h3>
      </div>
      
      <div className="input-group">
        <label className="input-label" htmlFor="threshold">Power Threshold (kW)</label>
        <input 
          id="threshold"
          type="number"
          className="custom-input"
          value={threshold}
          onChange={(e) => setThreshold(e.target.value)}
          placeholder="e.g. 150"
        />
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          You will receive an alert if the live power reading exceeds this value.
        </p>
      </div>
    </div>
  );
};
