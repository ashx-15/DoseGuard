import React, { useState } from 'react';
import { Package, CheckCircle, AlertTriangle, Clock, Plug, Volume2, Activity, Edit, X, Loader2, Bluetooth } from 'lucide-react';

export function CompartmentGrid({ isConnected = false, isCaregiver = true }: { isConnected?: boolean, isCaregiver?: boolean }) {
  // --- CONNECTION STATE ---
  const [localConnected, setLocalConnected] = useState(isConnected);
  const [isConnecting, setIsConnecting] = useState(false);

  // --- COMPARTMENT STATE ---
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [compartments, setCompartments] = useState([
    { id: 'A1', medication: 'Metformin', pills: 14, status: 'scheduled', time: '08:00 AM', instruction: 'Take one pill after breakfast.' },
    { id: 'A2', medication: 'Lisinopril', pills: 7, status: 'taken', time: '09:00 AM', instruction: 'Take one pill with water.' },
    { id: 'A3', medication: 'Atorvastatin', pills: 30, status: 'scheduled', time: '08:00 PM', instruction: 'Take one pill before bed.' },
    { id: 'A4', medication: 'Amoxicillin', pills: 0, status: 'empty', time: '--', instruction: 'Compartment is empty.' },
    { id: 'A5', medication: 'Ibuprofen', pills: 12, status: 'overdue', time: '02:00 PM', instruction: 'Warning: You missed your afternoon dose. Take with food.' },
    { id: 'A6', medication: 'Omeprazole', pills: 10, status: 'scheduled', time: '07:00 AM', instruction: 'Take one pill 30 minutes before eating.' },
    { id: 'A7', medication: 'Aspirin', pills: 5, status: 'scheduled', time: '12:00 PM', instruction: 'Take one pill with food.' },
    { id: 'A8', medication: 'Vitamin D3', pills: 20, status: 'taken', time: '08:00 AM', instruction: 'Take one pill daily.' },
    { id: 'A9', medication: 'Empty', pills: 0, status: 'empty', time: '--', instruction: 'Compartment is empty.' },
  ]);

  const [editForm, setEditForm] = useState({ medication: '', pills: 0, time: '', instruction: '', status: 'empty' });

  // --- ACTIONS ---
  const handleSimulatedConnect = () => {
    setIsConnecting(true);
    // Simulate a 1.5 second Bluetooth pairing delay
    setTimeout(() => {
      setIsConnecting(false);
      setLocalConnected(true);
    }, 1500);
  };

  const handleSpeak = (id: string, medication: string, instruction: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(id);
      const utterance = new SpeechSynthesisUtterance(`${medication}. ${instruction}`);
      utterance.onend = () => setSpeakingId(null);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech not supported.");
    }
  };

  const openEditModal = (comp: any) => {
    setEditForm({ medication: comp.medication, pills: comp.pills, time: comp.time, instruction: comp.instruction, status: comp.status });
    setEditingId(comp.id);
  };

  const saveEdit = () => {
    setCompartments(prev => prev.map(c => c.id === editingId ? { ...c, ...editForm } : c));
    setEditingId(null);
  };

  // --- UI HELPERS ---
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'taken': return <CheckCircle className="h-5 w-5 text-emerald-600" />;
      case 'overdue': return <AlertTriangle className="h-5 w-5 text-red-600 animate-pulse" />;
      case 'scheduled': return <Clock className="h-5 w-5 text-amber-600" />;
      default: return <Package className="h-5 w-5 text-slate-300" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'taken': return 'border-emerald-200 bg-emerald-50/50';
      case 'overdue': return 'border-red-200 bg-red-50/50';
      case 'scheduled': return 'border-amber-200 bg-amber-50/50';
      default: return 'border-slate-100 bg-slate-50/30';
    }
  };

  // --- 1. OFFLINE / LOCKED STATE ---
  if (!localConnected) {
    return (
      <div className="bg-white p-12 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center animate-in fade-in duration-500 shadow-sm">
        <div className={`p-5 rounded-full mb-6 transition-all duration-500 ${isConnecting ? 'bg-blue-100 text-blue-600 scale-110' : 'bg-slate-100 text-slate-400'}`}>
          {isConnecting ? <Bluetooth className="h-10 w-10 animate-pulse" /> : <Plug className="h-10 w-10" />}
        </div>
        <h3 className="text-slate-900 font-black text-2xl mb-2">Pillbox Offline</h3>
        <p className="text-slate-500 text-sm max-w-sm mb-8 font-medium">
          Pair your DoseGuard hardware device to monitor compartments, edit schedules, and receive live updates.
        </p>
        
        <button 
          onClick={handleSimulatedConnect}
          disabled={isConnecting}
          className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-lg hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-200 flex items-center gap-3 disabled:bg-slate-300 disabled:shadow-none"
        >
          {isConnecting ? (
            <><Loader2 className="animate-spin" /> Pairing Device...</>
          ) : (
            <><Bluetooth size={20} /> Connect Now</>
          )}
        </button>
      </div>
    );
  }

  // --- 2. ONLINE / GRID STATE ---
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700 relative">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {compartments.map((comp) => (
          <div key={comp.id} className={`p-6 rounded-3xl border-2 transition-all hover:shadow-lg relative group ${getStatusColor(comp.status)}`}>
            
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <span className="bg-white px-3 py-1.5 rounded-lg text-xs font-black text-slate-600 border border-slate-200 shadow-sm uppercase tracking-wider">Slot {comp.id}</span>
              <div className="flex items-center gap-2">
                {isCaregiver && (
                  <button onClick={() => openEditModal(comp)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100" title="Edit Compartment">
                    <Edit size={16} />
                  </button>
                )}
                {getStatusIcon(comp.status)}
              </div>
            </div>

            {/* Details */}
            <div className="space-y-1 mb-5">
              <h4 className="font-black text-slate-900 text-xl leading-tight truncate">{comp.medication === 'Empty' ? 'Empty Slot' : comp.medication}</h4>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wide">Pills remaining: <span className="text-slate-800">{comp.pills}</span></p>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-slate-900/10 flex justify-between items-center">
              <div className="text-[12px] font-black text-slate-500 uppercase tracking-tighter flex items-center gap-1.5"><Clock size={14} className="text-slate-400" />{comp.time}</div>
              <button onClick={() => handleSpeak(comp.id, comp.medication, comp.instruction)} className={`p-2.5 rounded-xl transition-all flex items-center justify-center ${speakingId === comp.id ? 'bg-blue-600 text-white animate-pulse shadow-md' : 'bg-white text-blue-600 border border-blue-100 hover:bg-blue-50'}`} title="Play Instruction">
                {speakingId === comp.id ? <Activity size={18} /> : <Volume2 size={18} />}
              </button>
            </div>
            
            {comp.status === 'overdue' && <div className="absolute -top-3 -right-2 bg-red-600 text-white text-[10px] px-3 py-1 rounded-full font-black shadow-md border-2 border-white tracking-widest uppercase">OVERDUE</div>}
          </div>
        ))}
      </div>

      {/* --- EDIT MODAL OVERLAY --- */}
      {editingId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] shadow-2xl max-w-sm w-full p-6 animate-in zoom-in-95 duration-200 border border-slate-100">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <h3 className="text-xl font-black text-slate-800">Edit Slot {editingId}</h3>
              <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-700 bg-slate-100 p-2 rounded-full transition-colors"><X size={18} /></button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Medication Name</label>
                <input value={editForm.medication} onChange={e => setEditForm({...editForm, medication: e.target.value})} className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-xl px-4 py-3 outline-none font-bold text-slate-700 transition-all" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Pill Count</label>
                  <input type="number" value={editForm.pills} onChange={e => setEditForm({...editForm, pills: parseInt(e.target.value) || 0})} className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-xl px-4 py-3 outline-none font-bold text-slate-700 transition-all" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Time</label>
                  <input type="time" value={editForm.time} onChange={e => setEditForm({...editForm, time: e.target.value})} className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-xl px-4 py-3 outline-none font-bold text-slate-700 transition-all" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Status</label>
                <select value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value})} className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-xl px-4 py-3 outline-none font-bold text-slate-700 transition-all cursor-pointer">
                  <option value="scheduled">Scheduled</option>
                  <option value="taken">Taken</option>
                  <option value="overdue">Overdue</option>
                  <option value="empty">Empty</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Voice Instruction</label>
                <textarea value={editForm.instruction} onChange={e => setEditForm({...editForm, instruction: e.target.value})} className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-xl px-4 py-3 outline-none font-medium text-slate-600 text-sm h-24 resize-none transition-all" />
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button onClick={() => setEditingId(null)} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-2xl font-black hover:bg-slate-200 transition-all active:scale-95">Cancel</button>
              <button onClick={saveEdit} className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95">Save Update</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}