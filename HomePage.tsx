import React from 'react';
import { Pill, Activity, Bell, Mic, Settings, ArrowRight } from 'lucide-react';

interface HomePageProps {
  onGetStarted: (tab: string) => void;
}

export function HomePage({ onGetStarted }: HomePageProps) {
  const features = [
    {
      id: "dashboard",
      title: "Medication Dashboard",
      desc: "Track all your prescriptions, next doses, and alerts.",
      icon: <Pill className="w-6 h-6 text-blue-600" />,
      color: "bg-blue-50"
    },
    {
      id: "status",
      title: "Pillbox Status",
      desc: "Monitor smart pillbox compartments and refill alerts.",
      icon: <Activity className="w-6 h-6 text-emerald-600" />,
      color: "bg-emerald-50"
    },
    {
      id: "alerts",
      title: "Caregiver Alerts",
      desc: "Stay connected with your caregiver for missed doses.",
      icon: <Bell className="w-6 h-6 text-amber-600" />,
      color: "bg-amber-50"
    },
    {
      id: "voice",
      title: "Voice Interface",
      desc: "Control and query the app using natural speech.",
      icon: <Mic className="w-6 h-6 text-purple-600" />,
      color: "bg-purple-50"
    },
    {
      id: "settings",
      title: "Accessibility Settings",
      desc: "Personalize visuals, voice, and accessibility tools.",
      icon: <Settings className="w-6 h-6 text-pink-600" />,
      color: "bg-pink-50"
    }
  ];

  return (
    <div className="relative min-h-[calc(100vh-120px)] overflow-hidden rounded-3xl">
      {/* --- BEAUTIFUL PATTERN BACKGROUND --- */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* --- HEADER SECTION --- */}
        <div className="text-center mb-16 animate-in fade-in slide-in-from-top-6 duration-700">
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-4 tracking-tight">
            Welcome to <span className="text-blue-600">DoseGuard</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto font-medium">
            Your AI-powered medication management companion. Simple, accessible, and life-saving.
          </p>
        </div>

        {/* --- FEATURES GRID --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
          {features.map((item, index) => (
            <button
              key={item.id}
              onClick={() => onGetStarted(item.id)}
              className="group text-left bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 animate-in fade-in zoom-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={`w-14 h-14 ${item.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2 flex items-center justify-between">
                {item.title}
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
              </h3>
              <p className="text-slate-500 leading-relaxed text-sm">
                {item.desc}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}