import React, { useMemo, useState } from 'react';
import { Calendar, TrendingUp, Clock, FileText } from 'lucide-react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, isSameDay } from 'date-fns';
import { de } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import ZeiterfassungReport from './ZeiterfassungReport';

export default function ZeiterfassungStats({ lessons, currentDate }) {
  const [showReport, setShowReport] = useState(false);
  const SOLL_PRO_WOCHE = 45;
  const stats = useMemo(() => {
    const today = new Date();
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);

    // Alle aktiven Lektionen (geplant + abgeschlossen) zählen
    const activeLessons = lessons.filter(l => l.status === 'geplant' || l.status === 'abgeschlossen');

    const todayLessons = activeLessons.filter(l => 
      isSameDay(new Date(l.datum), today)
    );

    const weekLessons = activeLessons.filter(l => 
      isWithinInterval(new Date(l.datum), { start: weekStart, end: weekEnd })
    );

    const monthLessons = activeLessons.filter(l => 
      isWithinInterval(new Date(l.datum), { start: monthStart, end: monthEnd })
    );

    const calculateLektionen = (lessonsList) => {
      return lessonsList.reduce((sum, lesson) => {
        const dauer = lesson.dauer || 90; // Standard: 90 Min = 2 Lektionen
        return sum + Math.ceil(dauer / 45);
      }, 0);
    };

    const weekTotal = calculateLektionen(weekLessons);
    const weekDiff = weekTotal - SOLL_PRO_WOCHE;

    return {
      today: calculateLektionen(todayLessons),
      week: weekTotal,
      weekPlanned: weekTotal,
      month: calculateLektionen(monthLessons),
      weekDiff
    };
  }, [lessons, currentDate]);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border-2 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 font-medium mb-1">Heute</p>
              <p className="text-3xl font-bold text-blue-900">{stats.today}</p>
              <p className="text-xs text-blue-600 mt-1">Lektionen</p>
            </div>
            <Calendar className="w-10 h-10 text-blue-600 opacity-50" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border-2 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium mb-1">Diese Woche</p>
              <p className="text-3xl font-bold text-green-900">{stats.weekPlanned}</p>
              <p className="text-xs text-green-600 mt-1">von {SOLL_PRO_WOCHE} Soll</p>
            </div>
            <TrendingUp className="w-10 h-10 text-green-600 opacity-50" />
          </div>
        </div>

        <div className={`rounded-xl p-4 border-2 ${
          stats.weekDiff >= 0 
            ? 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200' 
            : 'bg-gradient-to-br from-red-50 to-red-100 border-red-200'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-medium mb-1 ${stats.weekDiff >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                Differenz
              </p>
              <p className={`text-3xl font-bold ${stats.weekDiff >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                {stats.weekDiff > 0 ? '+' : ''}{stats.weekDiff}
              </p>
              <p className={`text-xs mt-1 ${stats.weekDiff >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                Lektionen
              </p>
            </div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              stats.weekDiff >= 0 ? 'bg-emerald-200 text-emerald-700' : 'bg-red-200 text-red-700'
            }`}>
              <span className="text-lg font-bold">{stats.weekDiff >= 0 ? '✓' : '!'}</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border-2 border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600 font-medium mb-1">Dieser Monat</p>
              <p className="text-3xl font-bold text-purple-900">{stats.month}</p>
              <p className="text-xs text-purple-600 mt-1">Lektionen</p>
            </div>
            <Clock className="w-10 h-10 text-purple-600 opacity-50" />
          </div>
        </div>
      </div>

      <div className="mb-6">
        <Button onClick={() => setShowReport(true)} variant="outline" className="w-full md:w-auto">
          <FileText className="w-4 h-4 mr-2" />
          Zeiterfassung Bericht (Drucken / Speichern / Senden)
        </Button>
      </div>

      {showReport && (
        <ZeiterfassungReport 
          lessons={lessons} 
          currentDate={currentDate} 
          onClose={() => setShowReport(false)} 
        />
      )}
    </>
  );
}