import React, { useState } from 'react';
import { Bluetooth, BluetoothConnected } from 'lucide-react';
import { toast } from 'react-hot-toast';

// Default UUIDs (you can change these later to match your ESP32 exactly)
const ESP32_SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
const ESP32_CHARACTERISTIC_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';

export interface HardwareData {
  voltage: number;
  current: number;
  power: number;
  energy: number;
}

interface BluetoothConnectorProps {
  onDataReceived: (data: HardwareData) => void;
  onConnectionChange: (connected: boolean) => void;
}

export const BluetoothConnector: React.FC<BluetoothConnectorProps> = ({ onDataReceived, onConnectionChange }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [device, setDevice] = useState<BluetoothDevice | null>(null);

  const handleConnect = async () => {
    if (!navigator.bluetooth) {
      toast.error('Web Bluetooth API is not supported in this browser.');
      return;
    }

    try {
      setIsConnecting(true);
      
      const requestOptions = {
        filters: [{ name: 'ESP32_Energy_Monitor' }],
        optionalServices: [ESP32_SERVICE_UUID]
      };
      
      // Request device
      const bleDevice = await navigator.bluetooth.requestDevice(requestOptions);
      
      bleDevice.addEventListener('gattserverdisconnected', handleDisconnect);
      
      // Connect to GATT server
      const server = await bleDevice.gatt?.connect();
      
      if (!server) {
        throw new Error('Could not connect to GATT Server');
      }

      // Get Primary Service
      const service = await server.getPrimaryService(ESP32_SERVICE_UUID);
      
      // Get Characteristic
      const characteristic = await service.getCharacteristic(ESP32_CHARACTERISTIC_UUID);
      
      // Start receiving notifications
      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', handleCharacteristicValueChanged);
      
      setDevice(bleDevice);
      setIsConnected(true);
      onConnectionChange(true);
      toast.success(`Connected to ${bleDevice.name || 'ESP32 Device'}`);
      
    } catch (error) {
      console.error('Bluetooth connection failed', error);
      toast.error('Failed to connect to Bluetooth device.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setDevice(null);
    onConnectionChange(false);
    toast.error('Bluetooth device disconnected');
  };

  const disconnectDevice = () => {
    if (device && device.gatt?.connected) {
      device.gatt.disconnect();
    }
  };

  const handleCharacteristicValueChanged = (event: any) => {
    const value = event.target.value;
    const decoder = new TextDecoder('utf-8');
    const dataString = decoder.decode(value);
    
    console.log('Received BLE Payload:', dataString);
    
    try {
      // Split the comma-separated string: Voltage,Current,Power,Energy
      const parts = dataString.trim().split(',');
      
      if (parts.length >= 4) {
        const voltage = parseFloat(parts[0]);
        const current = parseFloat(parts[1]);
        const power = parseFloat(parts[2]);
        const energy = parseFloat(parts[3]);
        
        // Basic validation
        if (!isNaN(voltage) && !isNaN(current) && !isNaN(power) && !isNaN(energy)) {
          onDataReceived({ voltage, current, power, energy });
        } else {
          console.warn('BLE payload contained invalid numbers:', dataString);
        }
      } else {
        console.warn('Invalid BLE payload format. Expected 4 comma-separated values (Voltage,Current,Power,Energy). Received:', dataString);
      }
    } catch (e) {
      console.warn('Failed to process BLE payload:', dataString, e);
    }
  };

  return (
    <button 
      onClick={isConnected ? disconnectDevice : handleConnect}
      disabled={isConnecting}
      className={`nav-button ${isConnected ? 'active' : ''}`}
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '0.5rem',
        background: isConnected ? 'rgba(0, 255, 157, 0.1)' : 'rgba(255, 255, 255, 0.05)',
        color: isConnected ? '#00FF9D' : '#8B949E',
        border: `1px solid ${isConnected ? 'rgba(0, 255, 157, 0.3)' : 'rgba(255, 255, 255, 0.1)'}`,
        padding: '0.5rem 1rem',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        marginLeft: '1rem'
      }}
    >
      {isConnecting ? (
        <Bluetooth size={18} style={{ animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
      ) : isConnected ? (
        <BluetoothConnected size={18} />
      ) : (
        <Bluetooth size={18} />
      )}
      <span className="nav-text">
        {isConnecting ? 'Connecting...' : isConnected ? 'ESP32 Connected' : 'Connect ESP32'}
      </span>
    </button>
  );
};
