import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Tv, Lightbulb, ThermometerSnowflake, Waves, MonitorSmartphone, Car, Wind, Sun } from 'lucide-react';
import toast from 'react-hot-toast';

// Define thresholds for each room (in kW)
const ROOM_THRESHOLDS: Record<string, number> = {
  'Living Room': 2.5,
  'Bedroom': 1.5,
  'Kitchen': 3.5,
  'Bathroom': 2.0,
  'Study Room': 1.0,
  'Terrace': 1.0,
  'Garage': 4.0,
  'Hallway': 0.5
};

const initialRoomData = [
  {
    name: 'Living Room',
    power: 1.2,
    isAlert: false,
    appliances: [
      { name: 'TV', power: 0.15, basePower: 0.15, icon: <Tv size={18} />, active: true },
      { name: 'AC', power: 1.0, basePower: 1.0, icon: <ThermometerSnowflake size={18} />, active: true },
      { name: 'Lights', power: 0.05, basePower: 0.05, icon: <Lightbulb size={18} />, active: true }
    ]
  },
  {
    name: 'Bedroom',
    power: 0.85,
    isAlert: false,
    appliances: [
      { name: 'AC', power: 0.8, basePower: 0.8, icon: <ThermometerSnowflake size={18} />, active: true },
      { name: 'Lights', power: 0.05, basePower: 0.05, icon: <Lightbulb size={18} />, active: true }
    ]
  },
  {
    name: 'Kitchen',
    power: 2.4,
    isAlert: false,
    appliances: [
      { name: 'Refrigerator', power: 0.4, basePower: 0.4, icon: <ThermometerSnowflake size={18} />, active: true },
      { name: 'Microwave', power: 1.5, basePower: 1.5, icon: <Waves size={18} />, active: false },
      { name: 'Dishwasher', power: 2.0, basePower: 2.0, icon: <Waves size={18} />, active: true }
    ]
  },
  {
    name: 'Bathroom',
    power: 1.5,
    isAlert: false,
    appliances: [
      { name: 'Water Heater', power: 1.5, basePower: 1.5, icon: <ThermometerSnowflake size={18} />, active: true },
      { name: 'Lights', power: 0.05, basePower: 0.05, icon: <Lightbulb size={18} />, active: false }
    ]
  },
  {
    name: 'Study Room',
    power: 0.35,
    isAlert: false,
    appliances: [
      { name: 'Computer', power: 0.3, basePower: 0.3, icon: <MonitorSmartphone size={18} />, active: true },
      { name: 'Lights', power: 0.05, basePower: 0.05, icon: <Lightbulb size={18} />, active: true }
    ]
  },
  {
    name: 'Terrace',
    power: 0.4,
    isAlert: false,
    appliances: [
      { name: 'Outdoor Heater', power: 0.0, basePower: 2.0, icon: <Sun size={18} />, active: false },
      { name: 'Flood Lights', power: 0.4, basePower: 0.4, icon: <Lightbulb size={18} />, active: true }
    ]
  },
  {
    name: 'Garage',
    power: 0.1,
    isAlert: false,
    appliances: [
      { name: 'EV Charger', power: 0.0, basePower: 7.2, icon: <Car size={18} />, active: false },
      { name: 'Power Tools', power: 0.0, basePower: 1.5, icon: <Wind size={18} />, active: false },
      { name: 'Lights', power: 0.1, basePower: 0.1, icon: <Lightbulb size={18} />, active: true }
    ]
  },
  {
    name: 'Hallway',
    power: 0.05,
    isAlert: false,
    appliances: [
      { name: 'Lights', power: 0.05, basePower: 0.05, icon: <Lightbulb size={18} />, active: true }
    ]
  }
];

export const RoomApplianceTracker: React.FC = () => {
  const [rooms, setRooms] = useState(initialRoomData);
  const [lastAlertTime, setLastAlertTime] = useState<Record<string, number>>({});

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();

      setRooms(currentRooms => {
        return currentRooms.map(room => {
          // Clone the room and appliances
          const newRoom = { ...room, appliances: [...room.appliances] };
          let totalPower = 0;

          // Randomly fluctuate appliance power or toggle state
          newRoom.appliances = newRoom.appliances.map(app => {
            const newApp = { ...app };
            
            // 5% chance to toggle state (except for some always-on like fridge)
            if (newApp.name !== 'Refrigerator' && Math.random() < 0.05) {
              newApp.active = !newApp.active;
            }

            if (newApp.active) {
              // Fluctuate power by ±10% around base power
              const variation = (Math.random() * 0.2) - 0.1; 
              newApp.power = Number((newApp.basePower * (1 + variation)).toFixed(2));
            } else {
              newApp.power = 0;
            }

            totalPower += newApp.power;
            return newApp;
          });

          newRoom.power = Number(totalPower.toFixed(2));
          const threshold = ROOM_THRESHOLDS[newRoom.name];
          newRoom.isAlert = newRoom.power > threshold;

          // Check if we need to alert the user (cooldown of 10 seconds per room to avoid spam)
          if (newRoom.isAlert) {
            const lastAlert = lastAlertTime[newRoom.name] || 0;
            if (now - lastAlert > 10000) {
              // Find the appliance consuming the most power
              const highestAppliance = [...newRoom.appliances].sort((a, b) => b.power - a.power)[0];
              
              toast.error(
                `High Usage in ${newRoom.name}! ${highestAppliance.name} is consuming ${highestAppliance.power} kW.`, 
                {
                  style: {
                    background: '#161B22',
                    color: '#FF3B30',
                    border: '1px solid rgba(255, 59, 48, 0.3)',
                  },
                  iconTheme: {
                    primary: '#FF3B30',
                    secondary: '#161B22',
                  },
                  duration: 5000,
                }
              );
              
              setLastAlertTime(prev => ({ ...prev, [newRoom.name]: now }));
            }
          }

          return newRoom;
        });
      });
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, [lastAlertTime]);

  return (
    <div className="room-tracker-container">
      <div className="glass-panel room-chart-panel">
        <h2 className="section-title">Power Usage by Area (kW)</h2>
        <div style={{ height: '300px', width: '100%', marginTop: '1rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rooms} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#8B949E" tick={{ fill: '#8B949E', fontSize: 12 }} interval={0} angle={-45} textAnchor="end" height={60} />
              <YAxis stroke="#8B949E" tick={{ fill: '#8B949E' }} />
              <Tooltip 
                cursor={{ fill: 'rgba(0, 255, 157, 0.1)' }}
                contentStyle={{ 
                  backgroundColor: 'rgba(22, 27, 34, 0.9)', 
                  border: '1px solid rgba(0, 255, 157, 0.3)',
                  borderRadius: '8px',
                  color: '#fff'
                }} 
              />
              <Bar dataKey="power" radius={[4, 4, 0, 0]}>
                {rooms.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.isAlert ? '#FF3B30' : '#00FF9D'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rooms-grid">
        {rooms.map((room) => (
          <div key={room.name} className={`glass-panel room-card ${room.isAlert ? 'alert-highlight' : ''}`}>
            <div className="room-header">
              <h3>{room.name}</h3>
              <span className={`room-power ${room.isAlert ? 'text-alert' : ''}`}>
                {room.power} kW
              </span>
            </div>
            <div className="appliances-list">
              {room.appliances.map((appliance) => (
                <div key={appliance.name} className={`appliance-item ${appliance.active ? 'active' : 'inactive'}`}>
                  <div className="appliance-icon">{appliance.icon}</div>
                  <div className="appliance-info">
                    <span className="appliance-name">{appliance.name}</span>
                    <span className="appliance-status">{appliance.active ? 'Running' : 'Off'}</span>
                  </div>
                  <div className="appliance-power">
                    {appliance.active ? `${appliance.power} kW` : '0 kW'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
