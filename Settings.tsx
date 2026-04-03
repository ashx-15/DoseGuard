import React, { useState } from 'react';
import { Toggle } from './Toggle';
import { Eye, Headphones, Play, UserPlus, Trash } from 'lucide-react';
import type { User } from "../types";

type SettingsType = {
  highContrast: boolean;
  largeText: boolean;
  voiceReminders: boolean;
  hapticFeedback: boolean;
  reducedMotion: boolean;
  screenReaderOptimized: boolean;
  adaptiveTone: boolean;
  emergencyContacts: boolean;
};

type EmergencyContact = {
  name: string;
  contact: string;
};

export function Settings({ user }: { user: User }) {
  const [settings, setSettings] = useState<SettingsType>({
    highContrast: true,
    largeText: true,
    voiceReminders: true,
    hapticFeedback: true,
    reducedMotion: false,
    screenReaderOptimized: true,
    adaptiveTone: true,
    emergencyContacts: true,
  });

  const [contacts, setContacts] = useState<EmergencyContact[]>([
    { name: 'Primary Caregiver', contact: 'Sarah Thompson - (555) 123-4567' },
    { name: 'Doctor', contact: 'Dr. Martinez - (555) 987-6543' },
  ]);
  const [newContact, setNewContact] = useState<EmergencyContact>({ name: '', contact: '' });
  const [isPlaying, setIsPlaying] = useState(false);

  const voicePrompts = [
    "It's time for your morning medication. Please take your blood pressure pill from compartment A.",
    "Good job! You've been consistent with your medication schedule this week.",
    "Reminder: Your evening dose is due in 15 minutes. Compartment C contains your heart medication.",
    "Alert: You missed your afternoon dose. Please take it now if it's safe to do so.",
    "Your medication adherence is excellent this month. Keep up the great work!"
  ];

  const playVoicePrompt = (text: string) => {
    if ('speechSynthesis' in window) {
      setIsPlaying(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      speechSynthesis.speak(utterance);
    }
  };

  const stopVoice = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      setIsPlaying(false);
    }
  };

  const updateSetting = <K extends keyof SettingsType>(key: K, value: SettingsType[K]) => {
    setSettings((prev: SettingsType) => ({ ...prev, [key]: value }));
  };

  // Emergency contact handlers
  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContact.name.trim() || !newContact.contact.trim()) return;
    setContacts(prev => [...prev, newContact]);
    setNewContact({ name: '', contact: '' });
  };
  const handleRemoveContact = (idx: number) => {
    setContacts(prev => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-8">
      {/* Accessibility Section */}
      <section aria-labelledby="settings-heading">
        <h2 id="settings-heading" className="text-3xl font-bold text-slate-900 mb-6">
          Accessibility Settings
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Visual Settings */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center space-x-2">
              <Eye className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <span>Visual Accessibility</span>
            </h3>
            <div className="space-y-4">
              {[
                { key: 'highContrast', label: 'High Contrast Mode', desc: 'Enhanced colors for better visibility' },
                { key: 'largeText', label: 'Large Text', desc: 'Increase font size for readability' },
                { key: 'reducedMotion', label: 'Reduced Motion', desc: 'Minimize animations and transitions' },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-center justify-between">
                  <div>
                    <label className="font-medium text-slate-700">{label}</label>
                    <p className="text-slate-600 text-sm">{desc}</p>
                  </div>
                  <Toggle
                    id={key}
                    checked={settings[key as keyof SettingsType] ?? false}
                    onChange={(checked) => updateSetting(key as keyof SettingsType, checked)}
                    ariaLabel={`Enable ${label}`}
                  />
                </div>
              ))}
            </div>
          </div>
          {/* Audio & Haptic */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center space-x-2">
              <Headphones className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <span>Audio & Haptic</span>
            </h3>
            <div className="space-y-4">
              {[
                { key: 'voiceReminders', label: 'Voice Reminders', desc: 'Spoken medication alerts' },
                { key: 'hapticFeedback', label: 'Haptic Feedback', desc: 'Physical vibration alerts' },
                { key: 'adaptiveTone', label: 'Adaptive Voice Tone', desc: 'Voice tone adjusts based on adherence' },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-center justify-between">
                  <div>
                    <label className="font-medium text-slate-700">{label}</label>
                    <p className="text-slate-600 text-sm">{desc}</p>
                  </div>
                  <Toggle
                    id={key}
                    checked={settings[key as keyof SettingsType] ?? false}
                    onChange={(checked) => updateSetting(key as keyof SettingsType, checked)}
                    ariaLabel={`Enable ${label}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Voice Interface Demo */}
      <section aria-labelledby="voice-demo-heading">
        <h3 id="voice-demo-heading" className="text-2xl font-bold text-slate-900 mb-4">
          Voice Interface Demo
        </h3>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg font-semibold text-slate-900 mb-3">Sample Voice Prompts</h4>
              <div className="space-y-2">
                {voicePrompts.map((prompt, index) => (
                  <button
                    key={index}
                    onClick={() => playVoicePrompt(prompt)}
                    disabled={isPlaying}
                    className="w-full text-left p-3 bg-slate-50 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label={`Play voice prompt ${index + 1}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-slate-700 text-sm">{prompt}</span>
                      <Play className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-slate-900 mb-3">Voice Controls</h4>
              <div className="space-y-3">
                <button
                  onClick={() => playVoicePrompt("DoseGuard voice interface is ready. Say 'help' for available commands.")}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Test Voice Output
                </button>
                <button
                  onClick={stopVoice}
                  disabled={!isPlaying}
                  className="w-full bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                  Stop Voice
                </button>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h5 className="font-semibold text-blue-900 mb-2">Voice Commands</h5>
                  <ul className="text-blue-800 text-sm space-y-1">
                    <li>"What's my next dose?"</li>
                    <li>"Read my schedule"</li>
                    <li>"Repeat last message"</li>
                    <li>"Call my caregiver"</li>
                    <li>"Emergency help"</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Contacts - Now dynamic! */}
      <section aria-labelledby="emergency-heading">
        <h3 id="emergency-heading" className="text-2xl font-bold text-slate-900 mb-4">
          Emergency Contacts
        </h3>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <form onSubmit={handleAddContact} className="flex flex-col md:flex-row md:items-end gap-4 mb-6">
            <input
              type="text"
              value={newContact.name}
              onChange={(e) => setNewContact(c => ({ ...c, name: e.target.value }))}
              placeholder="Contact Name"
              className="flex-1 border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="text"
              value={newContact.contact}
              onChange={(e) => setNewContact(c => ({ ...c, contact: e.target.value }))}
              placeholder="Phone or Email"
              className="flex-1 border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <button
              type="submit"
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Add Contact
            </button>
          </form>
          <div className="space-y-4">
            {contacts.map((c, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg border border-emerald-200"
              >
                <div>
                  <p className="font-semibold text-emerald-900">{c.name}</p>
                  <p className="text-emerald-700">{c.contact}</p>
                </div>
                <button
                  className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-700 transition"
                  onClick={() => handleRemoveContact(idx)}
                  aria-label={`Remove ${c.name}`}
                >
                  <Trash className="h-4 w-4" aria-hidden="true" />
                  Remove
                </button>
              </div>
            ))}
            {contacts.length === 0 && (
              <div className="text-center text-emerald-700 py-8">No emergency contacts. Add one above!</div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
