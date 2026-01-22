import React from 'react';
import { User, Phone, Mail, Award, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const statusColors = {
  aktiv: 'bg-green-100 text-green-700 border-green-200',
  pruefung_angemeldet: 'bg-amber-100 text-amber-700 border-amber-200',
  bestanden: 'bg-blue-100 text-blue-700 border-blue-200',
  pausiert: 'bg-slate-100 text-slate-700 border-slate-200'
};

const statusLabels = {
  aktiv: 'Aktiv',
  pruefung_angemeldet: 'Prüfung angemeldet',
  bestanden: 'Bestanden',
  pausiert: 'Pausiert'
};

export default function StudentCard({ student, onClick }) {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: rechnungen = [] } = useQuery({
    queryKey: ['rechnungen', student.id],
    queryFn: () => base44.entities.Rechnung.filter({ student_id: student.id }),
    enabled: !!student.id
  });

  const { data: lessons = [] } = useQuery({
    queryKey: ['lessons', user?.email],
    queryFn: () => base44.entities.Fahrstunde.filter({ created_by: user.email }),
    enabled: !!user?.email
  });

  // Berechne offene Lektionen wie in der Monatsabrechnung
  const now = new Date();
  const aboLektionen = {
    '5er_abo_aktion': 5, '5er_abo_normal': 5, '10er_abo': 10,
    '15er_abo': 15, '20er_abo': 20, 'einzellektion': 1,
    'doppellektion': 2, 'pruefung': 1
  };

  const gekaufteLektionen = rechnungen
    .filter(r => r.status === 'bezahlt' || r.status === 'offen')
    .reduce((sum, r) => sum + (aboLektionen[r.abo_typ] || 0), 0);

  const gefahreneLektionen = lessons
    .filter(lesson => {
      if (lesson.student_id !== student.id) return false;
      if (lesson.status === 'abgesagt') return false;
      
      if (lesson.uhrzeit) {
        const lessonDate = new Date(lesson.datum);
        const [hours, minutes] = lesson.uhrzeit.split(':').map(Number);
        const lessonDateTime = new Date(lessonDate);
        lessonDateTime.setHours(hours, minutes, 0, 0);
        
        const dauer = lesson.dauer || 90;
        lessonDateTime.setMinutes(lessonDateTime.getMinutes() + dauer);
        
        if (lessonDateTime > now) return false;
      }
      
      return true;
    })
    .reduce((sum, lesson) => sum + Math.ceil(lesson.dauer / 45), 0);

  const offeneLektionen = Math.max(0, gekaufteLektionen - gefahreneLektionen);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200/60 hover:shadow-xl transition-all duration-300 cursor-pointer"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
            {student.vorname[0]}{student.nachname[0]}
          </div>
          <div>
            <h3 className="font-bold text-slate-900">{student.vorname} {student.nachname}</h3>
            <p className="text-sm text-slate-500">Klasse {student.fuehrerscheinklasse}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[student.status]}`}>
          {statusLabels[student.status]}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Phone className="w-4 h-4 text-slate-400" />
          <span>{student.telefon || '-'}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Mail className="w-4 h-4 text-slate-400" />
          <span className="truncate">{student.email || '-'}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2 px-3 py-2 bg-purple-50 rounded-lg border border-purple-200">
        <span className="text-xs font-medium text-purple-700">
          Verfügbare Lektionen: <span className={`font-bold ${offeneLektionen <= 2 && offeneLektionen > 0 ? 'text-orange-600' : offeneLektionen === 0 ? 'text-red-600' : ''}`}>{offeneLektionen}</span>
        </span>
      </div>

      {student.theorie_bestanden && (
        <div className="mt-3 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 rounded-lg border border-green-200">
          <Award className="w-4 h-4 text-green-600" />
          <span className="text-xs font-medium text-green-700">Theorie bestanden</span>
        </div>
      )}
    </motion.div>
  );
}