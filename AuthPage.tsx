import React, { useState } from "react";
import { 
  signInWithEmailAndPassword, 
  RecaptchaVerifier, 
  signInWithPhoneNumber 
} from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { Loader2, Mail, Phone, ChevronDown, UserPlus, ArrowLeft } from "lucide-react";

const COUNTRIES = [
  { code: "+91", name: "India", flag: "🇮🇳" },
  { code: "+1", name: "USA", flag: "🇺🇸" },
  { code: "+44", name: "UK", flag: "🇬🇧" },
];

export function AuthPage({ onAuthSuccess, onSwitchToSignup }: any) {
  // 🚨 State to control if we are on the Choice Screen or a Form
  const [view, setView] = useState<"choice" | "email" | "phone">("choice");
  
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const setupRecaptcha = () => {
    if (!(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
      });
    }
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setupRecaptcha();
    try {
      const fullNumber = `${country.code}${phoneNumber.trim()}`;
      const appVerifier = (window as any).recaptchaVerifier;
      const confirmation = await signInWithPhoneNumber(auth, fullNumber, appVerifier);
      setConfirmationResult(confirmation);
    } catch (err) {
      setError("Failed to send SMS.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      onAuthSuccess(result.user);
    } catch (err) {
      setError("Invalid credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- 1. CHOICE SCREEN ---
  if (view === "choice") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
        <div className="bg-white shadow-2xl rounded-3xl p-8 w-full max-w-md border border-slate-100 text-center animate-in fade-in zoom-in duration-300">
          <div className="mb-8">
            <div className="w-20 h-20 bg-blue-600 rounded-3xl mx-auto flex items-center justify-center shadow-lg shadow-blue-200 mb-4">
              <span className="text-4xl text-white">💊</span>
            </div>
            <h1 className="text-3xl font-black text-slate-800">DoseGuard</h1>
            <p className="text-slate-500 mt-2 font-medium">Your Smart Adherence Partner</p>
          </div>

          <div className="space-y-4">
            <button 
              onClick={() => setView("phone")}
              className="w-full flex items-center justify-center gap-3 bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all active:scale-95 shadow-md"
            >
              <Phone size={20} /> Login with Phone
            </button>
            
            <button 
              onClick={() => setView("email")}
              className="w-full flex items-center justify-center gap-3 bg-white text-slate-700 border-2 border-slate-100 py-4 rounded-2xl font-bold hover:border-blue-200 hover:bg-slate-50 transition-all active:scale-95"
            >
              <Mail size={20} className="text-blue-500" /> Use Email Address
            </button>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100"></span></div>
              <span className="relative bg-white px-4 text-xs font-bold text-slate-400 uppercase">New Here?</span>
            </div>

            <button 
              onClick={onSwitchToSignup}
              className="w-full flex items-center justify-center gap-3 bg-emerald-50 text-emerald-700 py-4 rounded-2xl font-bold hover:bg-emerald-100 transition-all active:scale-95"
            >
              <UserPlus size={20} /> Create New Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 2. LOGIN FORMS (Email or Phone) ---
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-4">
      <div id="recaptcha-container"></div>
      <div className="bg-white shadow-2xl rounded-3xl p-8 w-full max-w-md border border-slate-100 relative animate-in slide-in-from-bottom-4 duration-300">
        
        <button 
          onClick={() => { setView("choice"); setConfirmationResult(null); setError(""); }}
          className="absolute top-6 left-6 text-slate-400 hover:text-blue-600 flex items-center gap-1 text-sm font-bold"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <h2 className="text-2xl font-black mb-8 mt-4 text-center text-slate-800">
          {view === "email" ? "Email Login" : "Phone Login"}
        </h2>

        {error && <p className="bg-red-50 text-red-600 text-xs p-3 rounded-xl mb-6 text-center">{error}</p>}

        {view === "email" ? (
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" required />
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" required />
            <button disabled={isLoading} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100">
              {isLoading ? <Loader2 className="animate-spin mx-auto" /> : "Sign In"}
            </button>
          </form>
        ) : (
          !confirmationResult ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div className="flex gap-2">
                <div className="relative">
                  <select 
                    value={country.code} 
                    onChange={e => setCountry(COUNTRIES.find(c => c.code === e.target.value) || COUNTRIES[0])}
                    className="appearance-none bg-slate-50 border rounded-xl px-3 py-3 pr-8 font-bold outline-none"
                  >
                    {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-2 top-4 pointer-events-none text-slate-400" />
                </div>
                <input type="tel" placeholder="Mobile Number" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} className="flex-1 border rounded-xl px-4 py-3 font-bold outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
              <button disabled={isLoading} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold">
                {isLoading ? <Loader2 className="animate-spin mx-auto" /> : "Send OTP SMS"}
              </button>
            </form>
          ) : (
            <form onSubmit={async (e) => {
              e.preventDefault();
              setIsLoading(true);
              try {
                const result = await confirmationResult.confirm(otp);
                onAuthSuccess(result.user);
              } catch { setError("Invalid OTP"); }
              finally { setIsLoading(false); }
            }} className="space-y-4">
              <input type="text" placeholder="6-digit OTP" value={otp} onChange={e => setOtp(e.target.value)} className="w-full border rounded-xl px-4 py-3 text-center text-2xl tracking-widest outline-none focus:ring-2 focus:ring-blue-500" maxLength={6} required />
              <button disabled={isLoading} className="w-full bg-green-600 text-white py-4 rounded-xl font-bold">Confirm & Login</button>
            </form>
          )
        )}
      </div>
    </div>
  );
}

export default AuthPage;