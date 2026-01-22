import React from 'react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Clock, User, MapPin, Star } from 'lucide-react';
import { motion } from 'framer-motion';

const statusColors = {
  geplant: 'bg-blue-100 text-blue-700 border-blue-200',
  abgeschlossen: 'bg-green-100 text-green-700 border-green-200',
  abgesagt: 'bg-red-100 text-red-700 border-red-200'
};

const statusLabels = {
  geplant: 'Geplant',
  abgeschlossen: 'Abgeschlossen',
  abgesagt: 'Abgesagt'
};

const typeColors = {
  normal: 'bg-slate-100 text-slate-700',
  autobahn: 'bg-purple-100 text-purple-700',
  ueberlandfahrt: 'bg-green-100 text-green-700',
  nachtfahrt: 'bg-indigo-100 text-indigo-700',
  pruefungsfahrt: 'bg-amber-100 text-amber-700'
};

const typeLabels = {
  normal: 'Normal',
  autobahn: 'Autobahn',
  ueberlandfahrt: 'Überland',
  nachtfahrt: 'Nacht',
  pruefungsfahrt: 'Prüfung'
};

export default function LessonCard({ lesson, students, onEdit }) {
  const student = students.find(s => s.id === lesson.student_id);
  const studentName = student ? `${student.vorname} ${student.nachname}` : 'Unbekannter Schüler';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      onClick={() => onEdit(lesson)}
      className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200/60 hover:shadow-xl transition-all duration-300 cursor-pointer"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4 text-slate-400" />
            <h3 className="font-bold text-slate-900">{studentName}</h3>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{format(new Date(lesson.datum), 'dd.MM.yyyy', { locale: de })}</span>
            <span className="text-slate-300">•</span>
            <span>{lesson.uhrzeit}</span>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[lesson.status]}`}>
          {statusLabels[lesson.status]}
        </span>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-slate-400" />
          <span className={`px-2 py-1 rounded-lg text-xs font-medium ${typeColors[lesson.typ]}`}>
            {typeLabels[lesson.typ]}
          </span>
          <span className="text-sm text-slate-600">{lesson.dauer} Min.</span>
        </div>

        {lesson.themen && (
          <p className="text-sm text-slate-600 line-clamp-2">{lesson.themen}</p>
        )}

        {lesson.bewertung && lesson.status === 'abgeschlossen' && (
          <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span className="text-sm font-semibold text-slate-900">
              Bewertung: {lesson.bewertung}/5
            </span>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <span className="text-sm text-slate-500">{lesson.preis} CHF</span>
          {lesson.bezahlt ? (
            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
              Bezahlt
            </span>
          ) : (
            <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded">
              Offen
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}