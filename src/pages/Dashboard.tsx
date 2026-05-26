import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { LiveChart } from '../components/LiveChart';
import { ThresholdControl } from '../components/ThresholdControl';
import { StatusIndicator } from '../components/StatusIndicator';
import { Zap, Activity, Battery, Flame } from 'lucide-react';
import { BluetoothConnector, HardwareData } from '../components/BluetoothConnector';

interface Reading {
  id: string | number;
  power: number;
  created_at: string;
}

export const Dashboard: React.FC = () => {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [threshold, setThreshold] = useState<string>('150');
  const [currentValue, setCurrentValue] = useState<number | null>(null);
  const [hardwareData, setHardwareData] = useState<HardwareData | null>(null);
  const [isBluetoothConnected, setIsBluetoothConnected] = useState<boolean>(false);
  const isBluetoothConnectedRef = useRef(false);

  useEffect(() => {
    isBluetoothConnectedRef.current = isBluetoothConnected;
  }, [isBluetoothConnected]);
  
  const thresholdRef = useRef(150);

  useEffect(() => {
    thresholdRef.current = Number(threshold) || Infinity;
  }, [threshold]);

  useEffect(() => {
    // Fetch initial data from Supabase
    const fetchInitialData = async () => {
      const { data } = await supabase
        .from('power_readings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
        
      if (data && data.length > 0) {
        const sortedData = data.reverse(); // oldest to newest for the chart
        setReadings(sortedData);
        setCurrentValue(sortedData[sortedData.length - 1].power);
      }
    };
    fetchInitialData();

    // Subscribe to Supabase real-time updates
    const channel = supabase
      .channel('public:power_readings')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'power_readings' }, (payload) => {
        // Ignore real-time updates if we are the ones sending data via Bluetooth
        // to prevent duplicate data points on the graph
        if (isBluetoothConnectedRef.current) return;

        const newReading = payload.new as Reading;
        
        setReadings((prev) => {
          const updated = [...prev, newReading];
          return updated.slice(-50); // Keep last 50 readings
        });
        
        setCurrentValue(newReading.power);

        // Check threshold
        if (newReading.power > thresholdRef.current) {
          toast.error(`High Power Alert: ${newReading.power} kW exceeded threshold!`, {
            style: {
              background: '#161B22',
              color: '#FF3B30',
              border: '1px solid rgba(255, 59, 48, 0.3)',
            },
            iconTheme: {
              primary: '#FF3B30',
              secondary: '#161B22',
            },
            duration: 4000,
          });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <>
      <div className="status-banner">
        <StatusIndicator currentValue={currentValue} threshold={Number(threshold) || Infinity} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', margin: '2rem 0' }}>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem' }}>
          <div style={{ backgroundColor: 'rgba(0, 255, 157, 0.1)', padding: '1rem', borderRadius: '12px', color: '#00FF9D' }}>
            <Zap size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.2rem', margin: 0 }}>Voltage</h3>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {hardwareData?.voltage?.toFixed(1) || '--'} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 400 }}>V</span>
            </div>
          </div>
        </div>
        
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem' }}>
          <div style={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', padding: '1rem', borderRadius: '12px', color: '#38BDF8' }}>
            <Activity size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.2rem', margin: 0 }}>Current</h3>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {hardwareData?.current?.toFixed(2) || '--'} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 400 }}>A</span>
            </div>
          </div>
        </div>
        
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem' }}>
          <div style={{ backgroundColor: 'rgba(251, 191, 36, 0.1)', padding: '1rem', borderRadius: '12px', color: '#FBBF24' }}>
            <Flame size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.2rem', margin: 0 }}>Power</h3>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {hardwareData?.power?.toFixed(1) || '--'} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 400 }}>W</span>
            </div>
          </div>
        </div>
        
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem' }}>
          <div style={{ backgroundColor: 'rgba(167, 139, 250, 0.1)', padding: '1rem', borderRadius: '12px', color: '#A78BFA' }}>
            <Battery size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.2rem', margin: 0 }}>Energy</h3>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {hardwareData?.energy?.toFixed(2) || '--'} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 400 }}>kWh</span>
            </div>
          </div>
        </div>
      </div>

      <main className="dashboard-grid">
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Live Power Consumption
            </h2>
            <BluetoothConnector 
              onConnectionChange={setIsBluetoothConnected}
              onDataReceived={async (data) => {
                setHardwareData(data);
                
                // Update the graph and status immediately for snappy UI
                const newReading = {
                  id: Date.now().toString(),
                  power: data.power,
                  created_at: new Date().toISOString()
                };
                
                setReadings((prev) => {
                  const updated = [...prev, newReading];
                  return updated.slice(-50);
                });
                setCurrentValue(data.power);

                // Trigger alert locally if threshold exceeded
                if (data.power > thresholdRef.current) {
                  toast.error(`High Power Alert: ${data.power} kW exceeded threshold!`, {
                    style: { background: '#161B22', color: '#FF3B30', border: '1px solid rgba(255, 59, 48, 0.3)' },
                    iconTheme: { primary: '#FF3B30', secondary: '#161B22' },
                    duration: 4000,
                  });
                }

                // Send to DB in background
                await supabase.from('power_readings').insert([{ 
                  voltage: data.voltage,
                  current: data.current,
                  power: data.power,
                  energy: data.energy
                }]);
              }}
            />
          </div>
          <div style={{ flex: 1, minHeight: '400px' }}>
            <LiveChart data={readings} />
          </div>
        </div>

        <ThresholdControl threshold={threshold} setThreshold={setThreshold} />
      </main>
    </>
  );
};
