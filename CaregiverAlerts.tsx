// ...existing code...
import React, { useEffect, useState } from 'react';
import { AlertTriangle, Bell, Phone, Mail, CheckCircle, Clock, User as UserIcon } from 'lucide-react';
import type { User } from "../types";


interface AlertType {
  id: number;
  type: 'missed' | 'adherence' | 'refill' | string;
  message: string;
  time: string;
  severity: 'high' | 'medium' | 'low' | string;
  acknowledged: boolean;
  patient: string;
  caregiverName?: string;
  caregiverNumber?: string;
}

export function CaregiverAlerts({ user }: { user: User }) {
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [patientName, setPatientName] = useState<string>('Default Patient');
  const [caregiverName, setCaregiverName] = useState<string>('Caregiver');
  const [caregiverNumber, setCaregiverNumber] = useState<string>('Not Available');

  // Load alerts from localStorage and ensure new users start with zero alerts
  useEffect(() => {
    const storedAlerts = localStorage.getItem('alerts');

    if (storedAlerts === null) {
      // First-time user: initialize empty alerts array
      localStorage.setItem('alerts', JSON.stringify([]));
      setAlerts([]);
    } else {
      try {
        const parsed = JSON.parse(storedAlerts);
        setAlerts(Array.isArray(parsed) ? parsed : []);
      } catch {
        // If stored value is corrupted, reset to empty
        localStorage.setItem('alerts', JSON.stringify([]));
        setAlerts([]);
      }
    }

    // If you store patient/caregiver details in localStorage
    const meds = localStorage.getItem('medications');
    if (meds) {
      try {
        const parsed = JSON.parse(meds);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPatientName(parsed[0].name || 'Patient');
          setCaregiverName(parsed[0].caregiverName || 'Caregiver');
          setCaregiverNumber(parsed[0].caregiverNumber || 'Not Available');
        }
      } catch {
      }
    }
  }, []);

  // Acknowledge alert
  const acknowledgeAlert = (id: number) => {
    const updated = alerts.map(alert =>
      alert.id === id ? { ...alert, acknowledged: true } : alert
    );
    setAlerts(updated);
    localStorage.setItem('alerts', JSON.stringify(updated));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'border-red-300 bg-red-50';
      case 'medium':
        return 'border-amber-300 bg-amber-50';
      case 'low':
        return 'border-blue-300 bg-blue-50';
      default:
        return 'border-slate-300 bg-slate-50';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high':
        return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case 'medium':
        return <Clock className="h-5 w-5 text-amber-600" />;
      case 'low':
        return <Bell className="h-5 w-5 text-blue-600" />;
      default:
        return <Bell className="h-5 w-5 text-slate-400" />;
    }
  };

  const activeAlertCount = alerts.filter(alert => !alert.acknowledged).length;
  const patientCount = alerts.length > 0 ? new Set(alerts.map(a => a.patient)).size : 0;
  const weeklyAdherence = alerts.length === 0 ? '0%' : '--%';

  return (
    <div className="space-y-8">
      <section aria-labelledby="alerts-heading">
        <h2 id="alerts-heading" className="text-3xl font-bold text-slate-900 mb-6">
          Caregiver Alert Center
        </h2>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {activeAlertCount}
              </div>
              <div className="text-slate-600 text-sm">Active Alerts</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600">{weeklyAdherence}</div>
              <div className="text-slate-600 text-sm">Weekly Adherence</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{patientCount}</div>
              <div className="text-slate-600 text-sm">Patient{patientCount !== 1 ? 's' : ''}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Patient + Caregiver Info */}
      <section aria-labelledby="patient-info-heading">
        <h3 id="patient-info-heading" className="text-xl font-bold text-slate-900 mb-4">
          Patient & Caregiver Information
        </h3>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-100 p-3 rounded-full">
              <UserIcon className="h-6 w-6 text-blue-600" aria-hidden="true" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-slate-900">{patientName}</h4>
              <p className="text-slate-600 text-sm">
                Caregiver: {caregiverName} • {caregiverNumber}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Alerts list */}
      <section aria-labelledby="alerts-list-heading">
        <h3 id="alerts-list-heading" className="text-xl font-bold text-slate-900 mb-4">
          Recent Alerts
        </h3>
        <div className="space-y-4">
          {alerts.length === 0 ? (
            <p className="text-gray-500">No alerts yet 🎉</p>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-6 rounded-xl border-2 transition-all duration-200 ${getSeverityColor(
                  alert.severity
                )} ${alert.acknowledged ? 'opacity-60' : 'hover:shadow-md'}`}
                role="alert"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    {getSeverityIcon(alert.severity)}
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900 mb-1">{alert.message}</p>
                      <div className="flex items-center space-x-4 text-sm text-slate-600">
                        <span>{alert.time}</span>
                        <span>Patient: {alert.patient}</span>
                        <span className="capitalize">Severity: {alert.severity}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {alert.acknowledged ? (
                      <div className="flex items-center space-x-2 text-emerald-600">
                        <CheckCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">Acknowledged</span>
                      </div>
                    ) : (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="bg-slate-600 text-white px-3 py-1 rounded-md text-sm hover:bg-slate-700 transition-colors"
                        >
                          Acknowledge
                        </button>
                        {caregiverNumber !== 'Not Available' && (
                          <button className="bg-blue-600 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-700 transition-colors">
                            <Phone className="h-3 w-3" />
                          </button>
                        )}
                        <button className="bg-emerald-600 text-white px-3 py-1 rounded-md text-sm hover:bg-emerald-700 transition-colors">
                          <Mail className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
// ...existing code...