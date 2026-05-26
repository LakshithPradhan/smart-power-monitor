import React from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

interface Reading {
  id: number | string;
  power: number;
  created_at: string;
}

interface LiveChartProps {
  data: Reading[];
}

export const LiveChart: React.FC<LiveChartProps> = ({ data }) => {
  // Format the date for the X-axis
  const formattedData = data.map(item => {
    const date = new Date(item.created_at);
    return {
      ...item,
      timeString: `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`
    };
  });

  return (
    <div style={{ width: '100%', height: '400px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={formattedData}
          margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00FF9D" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00FF9D" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis 
            dataKey="timeString" 
            stroke="#8B949E" 
            tick={{ fill: '#8B949E', fontSize: 12 }} 
            tickMargin={10}
            minTickGap={30}
          />
          <YAxis 
            stroke="#8B949E" 
            tick={{ fill: '#8B949E', fontSize: 12 }}
            tickMargin={10}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(22, 27, 34, 0.9)', 
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              color: '#fff'
            }}
            itemStyle={{ color: '#00FF9D', fontWeight: 'bold' }}
            labelStyle={{ color: '#8B949E', marginBottom: '5px' }}
          />
          <Area 
            type="monotone" 
            dataKey="power" 
            stroke="#00FF9D" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorValue)" 
            isAnimationActive={false} // Disable to avoid weird jumps on live data
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
