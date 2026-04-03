import React from 'react';
import { Pill, Mic, ShieldCheck, BarChart3, Settings, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-blue-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-md py-4 px-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Pill className="text-blue-600 h-6 w-6" />
          <h1 className="text-xl font-bold text-slate-800">DoseGuard</h1>
        </div>
        <nav className="space-x-4">
          <Link to="/dashboard" className="text-slate-700 hover:text-blue-600 font-medium">
            Dashboard
          </Link>
          <Link to="/voice" className="text-slate-700 hover:text-blue-600 font-medium">
            Voice
          </Link>
          <Link to="/settings" className="text-slate-700 hover:text-blue-600 font-medium">
            Settings
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-12">
        <div className="max-w-2xl">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            Your Smart Medication Assistant 💊
          </h2>
          <p className="text-lg text-slate-700 mb-8 leading-relaxed">
            DoseGuard helps patients and caregivers manage medication schedules 
            through voice assistance, reminders, and adherence tracking — all 
            in one accessible dashboard.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/dashboard"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg text-lg font-medium transition"
            >
              Go to Dashboard
            </Link>
            <Link
              to="/voice"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg text-lg font-medium transition"
            >
              Try Voice Mode
            </Link>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section className="bg-white py-12 px-6">
        <h3 className="text-3xl font-bold text-center text-slate-900 mb-10">
          Key Features
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-blue-50 p-6 rounded-xl shadow-sm text-center">
            <ShieldCheck className="mx-auto h-10 w-10 text-blue-600 mb-3" />
            <h4 className="text-lg font-semibold text-slate-900 mb-2">Medication Safety</h4>
            <p className="text-slate-600 text-sm">
              Receive timely alerts to prevent missed or incorrect doses.
            </p>
          </div>

          <div className="bg-emerald-50 p-6 rounded-xl shadow-sm text-center">
            <Mic className="mx-auto h-10 w-10 text-emerald-600 mb-3" />
            <h4 className="text-lg font-semibold text-slate-900 mb-2">Voice Assistance</h4>
            <p className="text-slate-600 text-sm">
              Use hands-free voice commands to check schedules or take doses.
            </p>
          </div>

          <div className="bg-amber-50 p-6 rounded-xl shadow-sm text-center">
            <BarChart3 className="mx-auto h-10 w-10 text-amber-600 mb-3" />
            <h4 className="text-lg font-semibold text-slate-900 mb-2">Adherence Tracking</h4>
            <p className="text-slate-600 text-sm">
              Monitor your daily and weekly progress to stay consistent.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-200 text-center py-6 mt-auto">
        <p className="text-sm">© {new Date().getFullYear()} DoseGuard. All Rights Reserved.</p>
        <div className="flex justify-center space-x-4 mt-2 text-slate-400">
          <Link to="/settings" className="hover:text-white"><Settings className="inline h-4 w-4" /></Link>
          <Link to="/login" className="hover:text-white"><LogIn className="inline h-4 w-4" /></Link>
        </div>
      </footer>
    </div>
  );
}
