import React, { useState, useEffect, useRef } from "react";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { Camera, User, Shield, Phone, Calendar, HeartPulse, Loader2 } from "lucide-react";

interface ProfileSetupProps {
  user: any;
  onComplete: () => void;
}

export function ProfileSetup({ user, onComplete }: ProfileSetupProps) {
  if (!user) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  const [role, setRole] = useState<"Patient" | "Caregiver" | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    age: "",
    emergencyContact: "",
    photo: "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ✅ PERSISTENCE LOGIC: Load existing data so you "Continue where you left off"
  useEffect(() => {
    const loadExistingProfile = async () => {
      const uid = user.uid || user.id;
      
      // 1. Check Cloud (Firestore)
      const docRef = doc(db, "users", uid);
      const snap = await getDoc(docRef);
      
      if (snap.exists()) {
        const data = snap.data();
        setFormData({
          name: data.name || user.displayName || "",
          phone: data.phone || user.phoneNumber || "",
          age: data.age || "",
          emergencyContact: data.emergencyContact || "",
          photo: data.photo || "",
        });
        setRole(data.role || null);
      } else {
        // 2. Fallback to Local Storage if Cloud is empty
        const local = localStorage.getItem(`profile_${uid}`);
        if (local) {
          const parsed = JSON.parse(local);
          setFormData(prev => ({ ...prev, ...parsed }));
          setRole(parsed.role || null);
        } else {
          // 3. Fallback to basic Auth info
          setFormData(prev => ({
            ...prev,
            name: user.displayName || "",
            phone: user.phoneNumber || ""
          }));
        }
      }
    };
    loadExistingProfile();
  }, [user]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData(prev => ({ ...prev, photo: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const uid = user.uid || user.id;

    try {
      const userRef = doc(db, "users", uid);
      
      // ✅ MERGE LOGIC: This ensures we don't overwrite empty fields with "nothing"
      const payload = {
        ...formData,
        role,
        uid,
        updatedAt: new Date().toISOString()
      };

      await setDoc(userRef, payload, { merge: true });
      localStorage.setItem(`profile_${uid}`, JSON.stringify(payload));
      localStorage.setItem(`setupComplete_${uid}`, "true");
      
      onComplete();
    } catch (err) {
      console.error(err);
      alert("Error saving progress.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[2.5rem] shadow-2xl p-8 max-w-xl w-full border border-slate-100">
        <h2 className="text-3xl font-black text-center text-slate-800 mb-6 tracking-tight">
          {formData.name ? `Welcome Back, ${formData.name.split(' ')[0]}` : "Complete Profile"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* PHOTO UPLOADER */}
          <div className="flex flex-col items-center mb-4">
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="relative w-28 h-28 rounded-full border-4 border-blue-50 bg-slate-100 flex items-center justify-center overflow-hidden cursor-pointer group transition-all"
            >
              {formData.photo ? (
                <img src={formData.photo} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <Camera className="w-8 h-8 text-slate-300" />
              )}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-white text-[10px] font-black uppercase">Edit</span>
              </div>
            </div>
          </div>

          {/* ROLE SELECTOR */}
          <div className="grid grid-cols-2 gap-4">
            <button type="button" onClick={() => setRole("Patient")} className={`p-4 rounded-2xl border-2 font-bold transition-all ${role === 'Patient' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-transparent text-slate-500'}`}>
              <User size={18} className="inline mr-2" /> Patient
            </button>
            <button type="button" onClick={() => setRole("Caregiver")} className={`p-4 rounded-2xl border-2 font-bold transition-all ${role === 'Caregiver' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-transparent text-slate-500'}`}>
              <Shield size={18} className="inline mr-2" /> Caregiver
            </button>
          </div>

          {/* FIELDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Full Name</label>
              <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 rounded-2xl py-3 px-4 font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Age</label>
              <input type="number" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} className="w-full bg-slate-50 rounded-2xl py-3 px-4 font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Phone</label>
              <input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-50 rounded-2xl py-3 px-4 font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Emergency Contact</label>
              <input value={formData.emergencyContact} onChange={e => setFormData({...formData, emergencyContact: e.target.value})} className="w-full bg-slate-50 rounded-2xl py-3 px-4 font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <button disabled={loading} className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black text-lg hover:bg-black transition-all flex items-center justify-center gap-3">
            {loading ? <Loader2 className="animate-spin" /> : "Finish Setup 🚀"}
          </button>
        </form>
      </div>
    </div>
  );
}