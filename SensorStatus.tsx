import React from 'react';
import { Zap, Eye, Scale } from 'lucide-react';

export function SensorStatus({ isConnected }: { isConnected: boolean }) {
  if (!isConnected) {
    return <div className="p-8 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl text-center text-slate-400 italic">No sensor data available.</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
        <div className="p-3 bg-blue-50 rounded-lg text-blue-600"><Eye size={20}/></div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase">IR Proximity</p>
          <p className="text-lg font-bold">Hand Detected</p>
        </div>
      </div>
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
        <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600"><Scale size={20}/></div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase">Load Cell</p>
          <p className="text-lg font-bold">450g (Normal)</p>
        </div>
      </div>
    </div>
  );
}