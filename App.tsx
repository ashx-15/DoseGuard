import React, { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import { PillboxStatus } from "./components/PillboxStatus";
import { CaregiverAlerts } from "./components/CaregiverAlerts";
import { VoiceInterface } from "./components/VoiceInterface";
import { Settings } from "./components/Settings";
import AuthPage from "./components/AuthPage";
import SignupPage from "./components/SignupPage";
import { HomePage } from "./components/HomePage";
import { ProfileSetup } from "./components/ProfileSetup";
import type { User } from "./types";

type AppUser = User & { photo?: string };
type TabType = "home" | "dashboard" | "status" | "alerts" | "voice" | "settings" | "signup" | "forgot";

function App() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [error, setError] = useState<string | null>(null);
  const [isSetupComplete, setIsSetupComplete] = useState<boolean>(true);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [detailedUser, setDetailedUser] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (user) {
      const uniqueIdentifier = user.id || "default_user";
      const isComplete = localStorage.getItem(`setupComplete_${uniqueIdentifier}`);
      setIsSetupComplete(isComplete === "true");
    } else {
      setIsSetupComplete(false);
    }
  }, [user]);

  const handleAuthSuccess = (loggedUser: any) => {
    try {
      const uniqueId = loggedUser.uid || Date.now().toString();
      let finalName = loggedUser.displayName || (loggedUser.email ? loggedUser.email.split('@')[0] : "User");
      let finalPhoto = "";

      const savedProfileStr = localStorage.getItem(`profile_${uniqueId}`);
      if (savedProfileStr) {
        localStorage.setItem("currentUser", savedProfileStr);
        const savedProfile = JSON.parse(savedProfileStr);
        if (savedProfile.name) finalName = savedProfile.name;
        if (savedProfile.photo) finalPhoto = savedProfile.photo; 
      }

      const userObj: AppUser = {
        id: uniqueId,
        name: finalName,
        email: loggedUser.email || "",
        role: loggedUser.role || "patient",
        photo: finalPhoto,
      };

      setUser(userObj);
      setActiveTab("home");
      setError(null);
    } catch (err) {
      setError("Failed to process user data");
      console.error("Auth success handler error:", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    setUser(null);
    setActiveTab("home");
    setShowProfileModal(false);
    setIsMenuOpen(false);
  };

  const handleNavigation = (tab: TabType) => {
    setActiveTab(tab);
    setIsMenuOpen(false);
  };

  const handleOpenProfile = () => {
    const uniqueId = user?.id || "default_user";
    const stored = localStorage.getItem(`profile_${uniqueId}`) || localStorage.getItem("currentUser");
    if (stored) setDetailedUser(JSON.parse(stored));
    setShowProfileModal(true);
  };

  const handleSetupComplete = () => {
    setIsSetupComplete(true);
    if (user) {
      const uniqueId = user.id || "default_user";
      const savedProfileStr = localStorage.getItem(`profile_${uniqueId}`);
      if (savedProfileStr) {
        const savedProfile = JSON.parse(savedProfileStr);
        setUser({ 
          ...user, 
          name: savedProfile.name || user.name,
          photo: savedProfile.photo || user.photo 
        });
      }
    }
  };

  if (!user) {
    if (activeTab === "signup") return <SignupPage onAuthSuccess={handleAuthSuccess} onSwitchToLogin={() => setActiveTab("home")} />;
    return <AuthPage onAuthSuccess={handleAuthSuccess} onSwitchToSignup={() => setActiveTab("signup")} />;
  }

  if (user && !isSetupComplete) return <ProfileSetup user={user} onComplete={handleSetupComplete} />;

  return (
    <div className="min-h-screen bg-gray-100 relative">
      <nav className="bg-blue-600 text-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <h1 className="text-xl font-bold cursor-pointer" onClick={() => handleNavigation("home")}>
            DoseGuard
          </h1>

          <div className="hidden lg:flex gap-6">
            {[
              { id: "dashboard", label: "Dashboard" },
              { id: "status", label: "Pillbox Status" },
              { id: "alerts", label: "Alerts" },
              { id: "voice", label: "Voice" },
              { id: "settings", label: "Settings" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.id as TabType)}
                className={`hover:text-blue-200 transition-colors ${activeTab === item.id ? "font-bold border-b-2 border-white" : ""}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button onClick={handleOpenProfile} className="flex items-center gap-2 group">
              {user.photo ? (
                <img src={user.photo} alt="Profile" className="w-8 h-8 rounded-full object-cover border border-white" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center border border-white">👤</div>
              )}
              <span className="hidden md:inline text-sm font-medium">{user.name}</span>
            </button>
            
            <button onClick={handleLogout} className="hidden sm:block bg-white text-blue-600 px-3 py-1 rounded text-sm font-bold">
              Logout
            </button>

            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden text-2xl p-1">
              {isMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="lg:hidden bg-blue-700 border-t border-blue-500 p-4 flex flex-col gap-4">
            {[
              { id: "dashboard", label: "Dashboard" }, { id: "status", label: "Pillbox Status" }, 
              { id: "alerts", label: "Alerts" }, { id: "voice", label: "Voice" }, { id: "settings", label: "Settings" },
            ].map((item) => (
              <button key={item.id} onClick={() => handleNavigation(item.id as TabType)} className={`text-left py-2 px-4 rounded ${activeTab === item.id ? "bg-blue-800 font-bold" : "hover:bg-blue-600"}`}>
                {item.label}
              </button>
            ))}
            <button onClick={handleLogout} className="sm:hidden text-left py-2 px-4 text-red-300 font-bold">Logout</button>
          </div>
        )}
      </nav>

      <main className="p-4 md:p-6 container mx-auto">
        <div className="max-w-full overflow-x-hidden">
          {activeTab === "home" && <HomePage onGetStarted={(tab) => handleNavigation((tab || "dashboard") as TabType)} />}
          {activeTab === "dashboard" && <Dashboard user={user} />}
          {activeTab === "status" && <PillboxStatus user={user} />}
          {activeTab === "alerts" && <CaregiverAlerts user={user} />}
          {activeTab === "voice" && <VoiceInterface user={user} />}
          {activeTab === "settings" && <Settings user={user} />}
        </div>
      </main>

      {/* --- PROFILE MODAL WITH RESTORED EDIT OPTION --- */}
      {showProfileModal && detailedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-[95%] sm:max-w-md relative animate-in zoom-in duration-200">
            <button onClick={() => setShowProfileModal(false)} className="absolute top-4 right-4 text-slate-400 text-xl hover:text-slate-600 transition-colors">✕</button>
            
            <div className="flex items-center gap-4 mb-6 border-b pb-4">
              {detailedUser.photo ? (
                <img src={detailedUser.photo} alt="Profile" className="w-16 h-16 rounded-full object-cover border-2 border-blue-100 shadow-sm" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-3xl">
                  {detailedUser.role === "Caregiver" ? "🛡️" : "💊"}
                </div>
              )}
              <div>
                <h2 className="text-xl font-bold text-slate-800">{detailedUser.name}</h2>
                <p className="text-sm text-blue-600 font-semibold uppercase tracking-wide">{detailedUser.role || "Role Not Set"}</p>
              </div>
            </div>

            <div className="space-y-4 text-slate-700">
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</span>
                <p className="font-medium">{detailedUser.email || user.email}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Age</span>
                  <p className="font-medium">{detailedUser.age || "N/A"}</p>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Phone Number</span>
                  <p className="font-medium">{detailedUser.phone || "N/A"}</p>
                </div>
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  {detailedUser.role === "Caregiver" ? "Patient's Phone" : "Emergency Contact"}
                </span>
                <p className="font-medium">{detailedUser.emergencyContact || "N/A"}</p>
              </div>
            </div>

            {/* ✅ RESTORED BUTTONS SECTION */}
            <div className="mt-8 flex gap-3">
              <button
                 onClick={() => {
                   setShowProfileModal(false);
                   setIsSetupComplete(false); // Triggers setup screen
                 }}
                 className="flex-1 bg-blue-50 text-blue-700 px-4 py-3 rounded-xl font-bold hover:bg-blue-100 transition-colors"
              >
                Edit Profile
              </button>
              <button
                 onClick={() => setShowProfileModal(false)}
                 className="flex-1 bg-slate-900 text-white px-4 py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;