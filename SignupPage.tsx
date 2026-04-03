import React, { useState } from "react";
import { 
  createUserWithEmailAndPassword, 
  updateProfile,
  RecaptchaVerifier, 
  signInWithPhoneNumber,
  User
} from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { Loader2, Mail, Phone, User as UserIcon } from "lucide-react";

interface SignupPageProps {
  onAuthSuccess: (user: User) => void;
  onSwitchToLogin: () => void;
}

const SignupPage: React.FC<SignupPageProps> = ({ onAuthSuccess, onSwitchToLogin }) => {
  const [signupMethod, setSignupMethod] = useState<"email" | "phone">("email");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Email Signup States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Phone Signup States
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<any>(null);

  const setupRecaptcha = () => {
    if (!(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
      });
    }
  };

  // ✅ Handle Email Signup
  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      // Update Firebase Profile with the Name
      await updateProfile(result.user, { displayName: name });
      
      localStorage.setItem("currentUser", JSON.stringify({ 
        name: name, 
        email: result.user.email,
        id: result.user.uid 
      }));
      
      onAuthSuccess(result.user);
    } catch (err: any) {
      setError(err.code === 'auth/email-already-in-use' ? "Email already exists." : "Failed to create account.");
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Handle Phone Signup (Step 1: Send OTP)
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setupRecaptcha();
    const appVerifier = (window as any).recaptchaVerifier;

    try {
      const formatPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
      const confirmation = await signInWithPhoneNumber(auth, formatPhone, appVerifier);
      setConfirmationResult(confirmation);
    } catch (err: any) {
      setError("Failed to send SMS. Check number.");
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Handle Phone Signup (Step 2: Verify OTP)
  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const result = await confirmationResult.confirm(otp);
      localStorage.setItem("currentUser", JSON.stringify({ 
        name: result.user.phoneNumber, 
        phone: result.user.phoneNumber,
        id: result.user.uid 
      }));
      onAuthSuccess(result.user);
    } catch (err) {
      setError("Invalid OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-4">
      <div id="recaptcha-container"></div>

      <div className="bg-white shadow-2xl rounded-3xl p-8 w-full max-w-md border border-slate-100">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-blue-700">DoseGuard</h2>
          <p className="text-slate-500 mt-2">Create your account to get started.</p>
        </div>

        {/* Toggle between Email and Phone Signup */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-8">
          <button 
            onClick={() => { setSignupMethod("email"); setConfirmationResult(null); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${signupMethod === "email" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"}`}
          >
            <Mail size={16} /> Email
          </button>
          <button 
            onClick={() => setSignupMethod("phone")}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${signupMethod === "phone" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"}`}
          >
            <Phone size={16} /> Phone
          </button>
        </div>

        {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 text-center">{error}</p>}

        {signupMethod === "email" ? (
          <form onSubmit={handleEmailSignup} className="space-y-4">
            <div className="relative">
              <UserIcon className="absolute left-3 top-3.5 text-slate-400" size={18} />
              <input 
                type="text" placeholder="Full Name" value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border rounded-xl pl-10 pr-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" required
              />
            </div>
            <input 
              type="email" placeholder="Email Address" value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" required
            />
            <input 
              type="password" placeholder="Create Password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" required
            />
            <button disabled={isLoading} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition">
              {isLoading ? <Loader2 className="animate-spin mx-auto" /> : "Create Account"}
            </button>
          </form>
        ) : (
          !confirmationResult ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <input 
                type="tel" placeholder="+91 Phone Number" value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" required
              />
              <button disabled={isLoading} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition">
                {isLoading ? <Loader2 className="animate-spin mx-auto" /> : "Verify via SMS"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <input 
                type="text" placeholder="6-digit OTP" value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full border rounded-xl px-4 py-3 text-center text-2xl tracking-widest focus:ring-2 focus:ring-blue-500 outline-none" maxLength={6} required
              />
              <button disabled={isLoading} className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition">
                {isLoading ? <Loader2 className="animate-spin mx-auto" /> : "Confirm OTP & Sign Up"}
              </button>
            </form>
          )
        )}

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-slate-500 text-sm">
            Already have an account? 
            <button onClick={onSwitchToLogin} className="ml-2 text-blue-600 font-bold hover:underline">Log In</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;