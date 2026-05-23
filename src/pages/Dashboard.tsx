import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { LiveChart } from '../components/LiveChart';
import { ThresholdControl } from '../components/ThresholdControl';
import { StatusIndicator } from '../components/StatusIndicator';
import { RoomApplianceTracker } from '../components/RoomApplianceTracker';
import { BluetoothConnector } from '../components/BluetoothConnector';

interface Reading {
  id: string | number;
  value: number;
  created_at: string;
}

export const Dashboard: React.FC = () => {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [threshold, setThreshold] = useState<string>('150');
  const [currentValue, setCurrentValue] = useState<number | null>(null);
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
        setCurrentValue(sortedData[sortedData.length - 1].value);
      }
    };
    fetchInitialData();

    // Subscribe to Supabase real-time updates
    const channel = supabase
      .channel('public:power_readings')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'power_readings' }, (payload) => {
        const newReading = payload.new as Reading;
        
        setReadings((prev) => {
          const updated = [...prev, newReading];
          return updated.slice(-50); // Keep last 50 readings
        });
        
        setCurrentValue(newReading.value);

        // Check threshold
        if (newReading.value > thresholdRef.current) {
          toast.error(`High Power Alert: ${newReading.value} kW exceeded threshold!`, {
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

    // Data Generator saving directly to Supabase
    const mockInterval = setInterval(async () => {
      // Don't generate mock data if Bluetooth is connected
      if (isBluetoothConnectedRef.current) return;

      const mockVal = Math.floor(Math.random() * 100) + 80;
      // Occasional spike
      const isSpike = Math.random() > 0.8;
      const finalVal = isSpike ? mockVal + 80 : mockVal;

      // Save to Supabase (the real-time subscription will update the UI)
      await supabase.from('power_readings').insert([{ value: finalVal }]);
    }, 3000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(mockInterval);
    };
  }, []);

  return (
    <>
      <div className="status-banner">
        <StatusIndicator currentValue={currentValue} threshold={Number(threshold) || Infinity} />
      </div>

      <main className="dashboard-grid">
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Live Power Consumption
            </h2>
            <BluetoothConnector 
              onConnectionChange={setIsBluetoothConnected}
              onDataReceived={async (value) => {
                await supabase.from('power_readings').insert([{ value }]);
              }}
            />
          </div>
          <div style={{ flex: 1, minHeight: '400px' }}>
            <LiveChart data={readings} />
          </div>
        </div>

        <ThresholdControl threshold={threshold} setThreshold={setThreshold} />
      </main>

      <div style={{ marginTop: '2rem' }}>
        <RoomApplianceTracker />
      </div>
    </>
  );
};
