import React, { useState } from 'react';
import { BatteryStatus } from './BatteryStatus';
import { CompartmentGrid } from './CompartmentGrid';
import { SensorStatus } from './SensorStatus';
import { Bluetooth, BluetoothOff, Mic, Activity } from 'lucide-react';
import type { User } from "../types";

export function PillboxStatus({ user }: { user: User }) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [device, setDevice] = useState<BluetoothDevice | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      const selectedDevice = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: 'DoseGuard' }],
        optionalServices: ['battery_service']
      });

      if (selectedDevice.gatt) {
        const server = await selectedDevice.gatt.connect();
        setDevice(selectedDevice);
        
        // Try to read battery immediately
        const service = await server.getPrimaryService('battery_service');
        const characteristic = await service.getCharacteristic('battery_level');
        const value = await characteristic.readValue();
        setBatteryLevel(value.getUint8(0));

        selectedDevice.addEventListener('gattserverdisconnected', () => {
          setDevice(null);
          setBatteryLevel(null);
        });
      }
    } catch (error) {
      console.error("Connection failed", error);
    } finally {
      setIsConnecting(false);
    }
  };

  const isConnected = !!device;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <h2 className="text-3xl font-bold text-slate-900 mb-6">Pillbox Device Status</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Pass data to Battery */}
        <BatteryStatus isConnected={isConnected} batteryLevel={batteryLevel} onConnect={handleConnect} isConnecting={isConnecting} />

        {/* Connectivity Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">System Sync</h3>
            {isConnected ? <Bluetooth className="text-blue-600" /> : <BluetoothOff className="text-slate-300" />}
          </div>
          <div className="flex items-center gap-2 mb-4">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className={isConnected ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
              {isConnected ? 'Linked to DoseGuard' : 'Link Required'}
            </span>
          </div>
          {isConnected && (
            <button onClick={() => device?.gatt?.disconnect()} className="text-xs text-slate-400 hover:underline">
              Disconnect Device
            </button>
          )}
        </div>

        {/* Voice System */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Mic size={20} className={isConnected ? "text-blue-600" : "text-slate-300"} /> Voice Interface
          </h3>
          <p className="text-sm text-slate-500 italic">
            {isConnected ? "Ready. Listening for: 'Is it time for meds?'" : "Connect Bluetooth to enable Voice commands."}
          </p>
        </div>
      </div>

      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
          Compartment Status {isConnected && <Activity size={18} className="text-green-500" />}
        </h2>
        <CompartmentGrid isConnected={isConnected} />
      </section>

      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Sensor Monitoring</h2>
        <SensorStatus isConnected={isConnected} />
      </section>
    </div>
  );
}