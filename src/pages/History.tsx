import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { supabase } from '../lib/supabase';

interface HistoryRecord {
  id: string;
  date: string;
  time: string;
  power: number;
}

export const History: React.FC = () => {
  const [historyData, setHistoryData] = useState<HistoryRecord[]>([]);
  const [chartData, setChartData] = useState<{ time: string; power: number }[]>([]);

  useEffect(() => {
    const fetchHistoryData = async () => {
      const { data, error } = await supabase
        .from('power_readings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        console.error('Error fetching history:', error);
        return;
      }

      if (data) {
        const mappedData: HistoryRecord[] = data.map((record: any) => {
          const recordDate = new Date(record.created_at);
          return {
            id: record.id.toString(),
            date: recordDate.toLocaleDateString(),
            time: recordDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            power: record.value
          };
        });

        const chartMapped = [...mappedData].reverse().map(item => ({
          time: item.time,
          power: item.power
        }));

        setHistoryData(mappedData);
        setChartData(chartMapped);
      }
    };

    fetchHistoryData();
  }, []);

  return (
    <div className="history-container">
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h2 className="section-title">Power Usage History (Last 24 Hours)</h2>
        <div style={{ height: '350px', width: '100%', marginTop: '1rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" stroke="#8B949E" tick={{ fill: '#8B949E' }} />
              <YAxis stroke="#8B949E" tick={{ fill: '#8B949E' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(22, 27, 34, 0.9)', 
                  border: '1px solid rgba(0, 255, 157, 0.3)',
                  borderRadius: '8px',
                  color: '#fff'
                }} 
              />
              <Line 
                type="monotone" 
                dataKey="power" 
                stroke="#00FF9D" 
                strokeWidth={3}
                dot={{ fill: '#161B22', stroke: '#00FF9D', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#00FF9D', stroke: '#fff' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-panel">
        <h2 className="section-title">Detailed Logs</h2>
        <div className="table-responsive">
          <table className="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Power Usage (kW)</th>
              </tr>
            </thead>
            <tbody>
              {historyData.map((record) => (
                <tr key={record.id}>
                  <td>{record.date}</td>
                  <td>{record.time}</td>
                  <td className={record.power > 100 ? 'text-alert' : 'text-normal'}>
                    {record.power} kW
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
