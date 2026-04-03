import React from 'react';
import { Link } from 'react-router-dom';
import { Pill } from 'lucide-react';

export function Navbar() {
  return (
    <nav className="bg-white shadow-sm py-3 px-6 flex justify-between items-center">
      <div className="flex items-center space-x-2">
        <Pill className="text-blue-600 h-5 w-5" />
        <h1 className="font-bold text-slate-800">DoseGuard</h1>
      </div>
      <div className="space-x-4">
        <Link to="/" className="hover:text-blue-600 text-slate-700">Home</Link>
        <Link to="/dashboard" className="hover:text-blue-600 text-slate-700">Dashboard</Link>
        <Link to="/voice" className="hover:text-blue-600 text-slate-700">Voice</Link>
        <Link to="/settings" className="hover:text-blue-600 text-slate-700">Settings</Link>
      </div>
    </nav>
  );
}
