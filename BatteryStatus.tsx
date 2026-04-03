import React from 'react';
import { Battery, BatteryLow, Plug, PlugZap } from 'lucide-react';

interface BatteryProps {
  isConnected: boolean;
  batteryLevel: number | null;
  onConnect: () => void;
  isConnecting: boolean;
}

export function BatteryStatus({ isConnected, batteryLevel, onConnect, isConnecting }: BatteryProps) {
  const isLow = batteryLevel !== null && batteryLevel < 20;

  if (!isConnected) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center space-y-4">
        <span className="flex items-center gap-2 text-red-600 font-bold">
          <Plug className="h-5 w-5" /> Device Offline
        </span>
        <button
          onClick={onConnect}
          disabled={isConnecting}
          className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition disabled:bg-slate-300"
        >
          {isConnecting ? "Pairing..." : "Connect Now"}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isLow ? <BatteryLow className="text-red-500" /> : <Battery className="text-emerald-500" />}
          Battery
        </div>
        <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full uppercase">Live</span>
      </h3>
      <div className="w-full bg-slate-100 rounded-full h-4 mb-2 overflow-hidden">
        <div 
          className={`h-full transition-all duration-1000 ${isLow ? 'bg-red-500' : 'bg-emerald-500'}`} 
          style={{ width: `${batteryLevel || 0}%` }}
        />
      </div>
      <p className="text-center font-black text-slate-800">{batteryLevel}%</p>
    </div>
  );
}