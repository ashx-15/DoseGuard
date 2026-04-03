// src/components/AdherenceChart.tsx
import { useMemo } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface DayData {
  date: string;
  taken: number;
  missed: number;
  total: number;
}

export function AdherenceChart({ data }: { data: DayData[] }) {
  // Fallback if no data
  const weeklyData = useMemo(() => {
    if (!data || data.length === 0) {
      return [
        { day: 'Mon', adherence: 0, taken: 0, total: 0 },
        { day: 'Tue', adherence: 0, taken: 0, total: 0 },
        { day: 'Wed', adherence: 0, taken: 0, total: 0 },
        { day: 'Thu', adherence: 0, taken: 0, total: 0 },
        { day: 'Fri', adherence: 0, taken: 0, total: 0 },
        { day: 'Sat', adherence: 0, taken: 0, total: 0 },
        { day: 'Sun', adherence: 0, taken: 0, total: 0 },
      ];
    }

    // Format for last 7 days
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return data.map(d => {
      const date = new Date(d.date);
      const day = days[date.getDay()];
      const adherence = d.total > 0 ? Math.round((d.taken / d.total) * 100) : 0;
      return { day, adherence, taken: d.taken, total: d.total };
    });
  }, [data]);

  // Weekly average
  const weeklyAverage = Math.round(
    weeklyData.reduce((sum, d) => sum + d.adherence, 0) / weeklyData.length
  );

  // Trend detection
  const trend = weeklyAverage >= 85 ? 'improving' : 'declining';

  // AI-generated insight (contextual)
  const insight = useMemo(() => {
    if (weeklyAverage === 0) {
      return "No data yet. Once you start recording doses, personalized AI insights will appear here.";
    } else if (weeklyAverage >= 90) {
      return "Excellent consistency! Your current adherence pattern is outstanding — the system will maintain gentle voice tone reinforcement.";
    } else if (weeklyAverage >= 70) {
      return "You're doing well, but some doses are missed. Try setting stronger reminders for evening or weekend doses.";
    } else {
      return "Adherence seems low this week. The system will increase reminder frequency and use motivational prompts to help you stay on track.";
    }
  }, [weeklyAverage]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-slate-600 text-sm">Weekly Average</p>
          <p className="text-3xl font-bold text-blue-600">{weeklyAverage}%</p>
        </div>
        <div
          className={`flex items-center space-x-2 px-3 py-1 rounded-full ${
            trend === 'improving'
              ? 'bg-emerald-100 text-emerald-600'
              : 'bg-amber-100 text-amber-600'
          }`}
        >
          {trend === 'improving' ? (
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <TrendingDown className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="font-medium text-sm capitalize">{trend}</span>
        </div>
      </div>

      {/* Bars */}
      <div className="relative">
        <div className="flex items-end justify-between space-x-2 h-48">
          {weeklyData.map(day => (
            <div key={day.day} className="flex-1 flex flex-col items-center">
              <div
                className="w-full bg-blue-600 rounded-t-md transition-all duration-500 hover:bg-blue-700"
                style={{ height: `${day.adherence * 1.5}px` }}
                role="img"
                aria-label={`${day.day}: ${day.adherence}% adherence, ${day.taken} of ${day.total} doses taken`}
              />
              <div className="mt-3 text-center">
                <p className="text-slate-900 font-semibold text-sm">{day.day}</p>
                <p className="text-slate-600 text-xs">{day.adherence}%</p>
                <p className="text-slate-500 text-xs">{day.taken}/{day.total}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Insight Box */}
      <div className="mt-6 p-4 bg-slate-50 rounded-lg">
        <h4 className="font-semibold text-slate-900 mb-2">AI Insights</h4>
        <p className="text-slate-700 text-sm leading-relaxed">{insight}</p>
      </div>
    </div>
  );
}
