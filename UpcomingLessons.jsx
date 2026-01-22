import React from 'react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Clock, User, Car } from 'lucide-react';
import { motion } from 'framer-motion';

const lessonTypeColors = {
  normal: 'bg-blue-100 text-blue-700',
  autobahn: 'bg-purple-100 text-purple-700',
  ueberlandfahrt: 'bg-green-100 text-green-700',
  nachtfahrt: 'bg-indigo-100 text-indigo-700',
  pruefungsfahrt: 'bg-amber-100 text-amber-700'
};

const lessonTypeLabels = {
  normal: 'Normal',
  autobahn: 'Autobahn',
  ueberlandfahrt: 'Überland',
  nachtfahrt: 'Nacht',
  pruefungsfahrt: 'Prüfung'
};

export default function UpcomingLessons({ lessons, students }) {
  const getStudentName = (studentId) => {
    const student = students.find(s => s.id === studentId);
    return student ? `${student.vorname} ${student.nachname}` : 'Unbekannt';
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-900">Anstehende Fahrstunden</h2>
        <Car className="w-5 h-5 text-blue-600" />
      </div>

      <div className="space-y-3">
        {lessons.length === 0 ? (
          <p className="text-center text-slate-400 py-8">Keine anstehenden Fahrstunden</p>
        ) : (
          lessons.slice(0, 5).map((lesson, index) => (
            <motion.div
              key={lesson.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all duration-200 border border-slate-200/60"
            >
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg">
                  {lesson.uhrzeit?.substring(0, 5)}
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <User className="w-4 h-4 text-slate-400" />
                  <p className="font-semibold text-slate-900 truncate">
                    {getStudentName(lesson.student_id)}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock className="w-3 h-3" />
                  <span>{format(new Date(lesson.datum), 'dd.MM.yyyy', { locale: de })}</span>
                  <span className="text-slate-300">•</span>
                  <span>{lesson.dauer} Min.</span>
                </div>
              </div>

              <div className={`px-3 py-1 rounded-full text-xs font-medium ${lessonTypeColors[lesson.typ]}`}>
                {lessonTypeLabels[lesson.typ]}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}