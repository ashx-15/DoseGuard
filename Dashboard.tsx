import React, { useState, useEffect, useRef } from "react";
import { useAppContext, Medication } from "../contexts/AppContext";
import { MedicationCard } from "./MedicationCard";
import { AdherenceChart } from "./AdherenceChart";
import axios from "axios";

// ✅ Define prop type explicitly
interface DashboardProps {
  user: any;
}

export default function Dashboard({ user }: DashboardProps) {
  const { medications, setMedications } = useAppContext();

  const [form, setForm] = useState({
    name: "",
    dosage: "",
    frequency: "",
    nextDose: "",
    compartment: "",
    brailleLabel: "",
    pillsLeft: 10,
    caregiverName: "",
    caregiverNumber: "",
  });

  const [editId, setEditId] = useState<number | null>(null);
  const [adherenceData, setAdherenceData] = useState<any[]>([]);
  const [userName, setUserName] = useState("User"); 
  const snoozeTimers = useRef<Record<number, NodeJS.Timeout>>({});

  // ✅ Send SMS to caregiver when dose is missed
  async function sendCaregiverSMS(medication: Medication) {
    try {
      if (!medication.caregiverNumber) {
        console.warn("No caregiver number found, skipping SMS.");
        return;
      }

      await axios.post("http://localhost:5000/api/send-sms", {
        caregiverNumber: medication.caregiverNumber,
        message: `⚠️ Alert: ${medication.name} dose was missed by the patient.\nScheduled Time: ${medication.nextDose}\nPlease contact the patient immediately.`,
      });
      console.log("✅ SMS sent successfully to caregiver");
    } catch (error) {
      console.error("❌ Failed to send SMS:", error);
    }
  }

  // ✅ Load from localStorage and verify User on mount
  useEffect(() => {
    const saved = localStorage.getItem("medications");
    if (saved) setMedications(JSON.parse(saved));

    const savedAdherence = localStorage.getItem("adherence");
    if (savedAdherence) setAdherenceData(JSON.parse(savedAdherence));

    // 🚨 BULLETPROOF CHECK: Verify the backpack matches the actual logged-in user
    const storedUser = localStorage.getItem("currentUser");
    
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        
        // If the emails don't match, it's a new account!
        if (user?.email && parsedUser.email !== user.email) {
          const freshName = user.email.split('@')[0];
          setUserName(freshName);
          localStorage.setItem("currentUser", JSON.stringify({ name: freshName, email: user.email }));
        } else {
          // Emails match, use the stored name
          setUserName(parsedUser.name || "User");
        }
      } catch (e) {
        console.error("Failed to parse stored user", e);
      }
    } else if (user?.email) {
      // Backpack is empty, generate a fresh name from their email
      const freshName = user.email.split('@')[0];
      setUserName(freshName);
      localStorage.setItem("currentUser", JSON.stringify({ name: freshName, email: user.email }));
    }
  }, [setMedications, user]);

  // ✅ Save updates to localStorage
  useEffect(() => {
    localStorage.setItem("medications", JSON.stringify(medications));
  }, [medications]);

  useEffect(() => {
    localStorage.setItem("adherence", JSON.stringify(adherenceData));
  }, [adherenceData]);

  // ✅ Helper: create alert for missed/refill cases
  function addAlert(
    message: string,
    severity: "high" | "medium" | "low",
    patient: string
  ) {
    const existing = JSON.parse(localStorage.getItem("alerts") || "[]");
    const newAlert = {
      id: Date.now(),
      type: severity === "high" ? "missed" : "refill",
      message,
      time: new Date().toLocaleString(),
      severity,
      acknowledged: false,
      patient,
    };
    localStorage.setItem("alerts", JSON.stringify([newAlert, ...existing]));
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // ✅ Add or Edit Medication
  const handleAddOrEditMedication = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !form.name ||
      !form.dosage ||
      !form.frequency ||
      !form.nextDose ||
      !form.compartment
    ) {
      alert("Please fill out all required fields.");
      return;
    }

    if (editId !== null) {
      setMedications((meds: Medication[]) =>
        meds.map((med) =>
          med.id === editId ? { ...med, ...form, id: editId } : med
        )
      );
      setEditId(null);
    } else {
      const newMed: Medication = {
        id: Date.now(),
        taken: false,
        doseStatus: "upcoming",
        ...form,
      };
      setMedications([...medications, newMed]);
    }

    setForm({
      name: "",
      dosage: "",
      frequency: "",
      nextDose: "",
      compartment: "",
      brailleLabel: "",
      pillsLeft: 10,
      caregiverName: "",
      caregiverNumber: "",
    });
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Delete this medication?")) {
      setMedications((meds: Medication[]) => meds.filter((m) => m.id !== id));
      if (editId === id) setEditId(null);
    }
  };

  const handleEdit = (med: Medication) => {
    setEditId(med.id);
    setForm({
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      nextDose: med.nextDose,
      compartment: med.compartment,
      brailleLabel: med.brailleLabel || "",
      pillsLeft: med.pillsLeft || 10,
      caregiverName: med.caregiverName || "",
      caregiverNumber: med.caregiverNumber || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ✅ Time utilities
  function getNowHM() {
    const now = new Date();
    return now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }

  function getMinutesSince(hm: string) {
    const [hh, mm] = hm.split(":").map(Number);
    const now = new Date();
    const dose = new Date(now);
    dose.setHours(hh, mm, 0, 0);
    return (now.getTime() - dose.getTime()) / 60000;
  }

  // ✅ Real-time dose alert & missed dose logic
  useEffect(() => {
    const timer = setInterval(() => {
      setMedications((meds: Medication[]) =>
        meds.map((med) => {
          const nowHM = getNowHM();
          const minutesSince = getMinutesSince(med.nextDose);

          if (
            med.nextDose === nowHM &&
            !["taken", "missed", "alerted", "snoozed"].includes(med.doseStatus)
          ) {
            return { ...med, doseStatus: "alerted" };
          }

          if (med.doseStatus === "snoozed" && med.snoozedUntil === nowHM)
            return { ...med, doseStatus: "alerted", snoozedUntil: undefined };

          if (med.doseStatus === "alerted" && minutesSince >= 10) {
            addAlert(`Missed dose for ${med.name}`, "high", med.name);
            sendCaregiverSMS(med);
            updateAdherence(false);
            return { ...med, doseStatus: "missed" };
          }

          return med;
        })
      );
    }, 60000);

    return () => clearInterval(timer);
  }, [setMedications]);

  const updateAdherence = (taken: boolean) => {
    const today = new Date().toLocaleDateString();
    setAdherenceData((prev: any[]) => {
      const existing = prev.find((d) => d.date === today);
      if (existing) {
        return prev.map((d) =>
          d.date === today
            ? {
                ...d,
                total: d.total + 1,
                taken: d.taken + (taken ? 1 : 0),
                missed: d.missed + (!taken ? 1 : 0),
              }
            : d
        );
      } else {
        return [
          ...prev,
          { date: today, total: 1, taken: taken ? 1 : 0, missed: taken ? 0 : 1 },
        ].slice(-7);
      }
    });
  };

  // ✅ Extract first name cleanly (prioritizing the passed prop, falling back to state)
  const displayRawName = user?.name || user?.displayName || userName;
  const firstName = displayRawName && displayRawName.trim() !== "" ? displayRawName.split(' ')[0] : "Guest";

  // ✅ UI Section
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Dynamic Name Display */}
      <h1 className="text-3xl font-bold text-blue-700 flex items-center gap-2">
        Welcome, {firstName} <span className="animate-bounce origin-bottom inline-block">👋</span>
      </h1>

      {/* Medication Form */}
      <form
        onSubmit={handleAddOrEditMedication}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"
      >
        {[
          { name: "name", placeholder: "Medicine Name", required: true },
          { name: "dosage", placeholder: "Dosage (e.g. 900mg)", required: true },
          {
            name: "frequency",
            placeholder: "Frequency (e.g. Once a day)",
            required: true,
          },
          {
            name: "nextDose",
            placeholder: "Next Dose Time",
            type: "time",
            required: true,
          },
          {
            name: "compartment",
            placeholder: "Compartment (e.g. A4)",
            required: true,
          },
          { name: "brailleLabel", placeholder: "Braille Label (optional)" },
          { name: "pillsLeft", placeholder: "Pills Left", type: "number" },
          { name: "caregiverName", placeholder: "Caregiver Name" },
          {
            name: "caregiverNumber",
            placeholder: "Caregiver Number",
            type: "tel",
          },
        ].map((field) => (
          <input
            key={field.name}
            name={field.name}
            value={(form as any)[field.name]}
            onChange={handleChange}
            placeholder={field.placeholder}
            type={field.type || "text"}
            required={field.required}
            className="border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
          />
        ))}

        <div className="md:col-span-2 flex space-x-4 mt-2">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white font-bold py-3.5 rounded-lg hover:bg-blue-700 transition shadow-md active:scale-[0.99]"
          >
            {editId !== null ? "Update Medication" : "Add Medication"}
          </button>
          {editId !== null && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm({
                  name: "",
                  dosage: "",
                  frequency: "",
                  nextDose: "",
                  compartment: "",
                  brailleLabel: "",
                  pillsLeft: 10,
                  caregiverName: "",
                  caregiverNumber: "",
                });
              }}
              className="flex-1 bg-slate-400 text-white font-bold py-3.5 rounded-lg hover:bg-slate-500 transition shadow-md active:scale-[0.99]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Medication List */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">
          Your Medications
        </h2>
        <div className="space-y-4">
          {medications.length === 0 ? (
            <div className="text-slate-500 text-center p-10 border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50">
              No medications yet. Add your first tablet above!
            </div>
          ) : (
            medications.map((med) => (
              <MedicationCard
                key={med.id}
                medication={med}
                onDelete={() => handleDelete(med.id)}
                onEdit={() => handleEdit(med)}
              />
            ))
          )}
        </div>
      </section>

      {/* Schedule + Adherence */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Today's Schedule
          </h2>
          <ul className="space-y-4">
            {medications.map((med) => (
              <li key={med.id} className="bg-slate-100 p-4 rounded-xl shadow-sm border border-slate-200 font-medium text-slate-700">
                <span className="font-bold text-slate-900">{med.name}</span> – {med.nextDose} 
                <span className="ml-2 text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full uppercase tracking-wider">{med.doseStatus}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            7-Day Adherence Pattern
          </h2>
          <AdherenceChart data={adherenceData} />
        </section>
      </div>
    </div>
  );
}