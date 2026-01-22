import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { 
  X, Edit2, ChevronRight, Trash2, FileText, Calendar, 
  CreditCard, Receipt, ClipboardCheck, Wallet, Archive
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { format } from 'date-fns';
import StudentDialog from './StudentDialog';
import ManoeverList from './ManoeverList';
import StudentPrintView from './StudentPrintView';
import ZahlungenSection from './ZahlungenSection';
import DateiAnhaengeSection from './DateiAnhaengeSection';
import PruefungenSection from './PruefungenSection';
import RechnungenSection from './RechnungenSection';
import AboUebersicht from './AboUebersicht';

const aboLabels = {
  '5er_abo_aktion': '5er Abo Aktion',
  '5er_abo_normal': '5er Abo Normal',
  '10er_abo': '10er Abo',
  '15er_abo': '15er Abo',
  '20er_abo': '20er Abo',
  'einzellektion': 'Einzellektion',
  'doppellektion': 'Doppellektion',
  'pruefung': 'Prüfung'
};

export default function StudentDetailDialog({ student, onClose }) {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showPrintView, setShowPrintView] = useState(false);
  const [activeSection, setActiveSection] = useState(null); // null, 'dokumente', 'ausbildungskarten', 'zahlungen', etc.
  const queryClient = useQueryClient();

  const { data: lessons = [] } = useQuery({
    queryKey: ['lessons', student.id],
    queryFn: () => base44.entities.Fahrstunde.filter({ student_id: student.id }, '-datum')
  });

  const { data: zahlungen = [] } = useQuery({
    queryKey: ['zahlungen', student.id],
    queryFn: () => base44.entities.Zahlung.filter({ student_id: student.id })
  });

  const { data: rechnungen = [] } = useQuery({
    queryKey: ['rechnungen', student.id],
    queryFn: () => base44.entities.Rechnung.filter({ student_id: student.id })
  });

  const updateStudentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Student.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setShowEditDialog(false);
    }
  });

  const deleteStudentMutation = useMutation({
    mutationFn: (id) => base44.entities.Student.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      onClose();
    }
  });

  const archiveMutation = useMutation({
    mutationFn: (id) => base44.entities.Student.update(id, { 
      archiviert: true, 
      archiviert_datum: format(new Date(), 'yyyy-MM-dd') 
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Schüler archiviert');
      onClose();
    }
  });

  const handleDelete = () => {
    if (window.confirm(`Möchten Sie ${student.vorname} ${student.nachname} wirklich löschen?`)) {
      deleteStudentMutation.mutate(student.id);
    }
  };

  const handleArchive = () => {
    if (window.confirm(`Möchten Sie ${student.vorname} ${student.nachname} archivieren?`)) {
      archiveMutation.mutate(student.id);
    }
  };

  const completedLessons = lessons.filter(l => l.status === 'abgeschlossen');
  const dokumente = student.dokumente || [];
  
  // Berechnungen
  const totalZahlungen = zahlungen.reduce((sum, z) => sum + (z.betrag || 0), 0);
  const totalOffen = completedLessons.filter(l => !l.bezahlt).reduce((sum, l) => sum + (l.preis || 0), 0);
  const saldo = student.saldo || 0;

  // Abo-Status berechnen
  const bezahlteRechnungen = rechnungen.filter(r => r.status === 'bezahlt');
  const aboLektionen = {
    '5er_abo_aktion': 5, '5er_abo_normal': 5, '10er_abo': 10,
    '15er_abo': 15, '20er_abo': 20, 'einzellektion': 1,
    'doppellektion': 2, 'pruefung': 1
  };
  const gekaufteLektionen = bezahlteRechnungen.reduce((sum, r) => sum + (aboLektionen[r.abo_typ] || 0), 0);
  const gefahreneLektionen = lessons.filter(l => l.status !== 'abgesagt').reduce((sum, l) => sum + Math.ceil(l.dauer / 45), 0);
  const offeneLektionen = Math.max(0, gekaufteLektionen - gefahreneLektionen);

  const menuItems = [
    { 
      id: 'abos', 
      icon: Receipt, 
      label: 'Abo-Übersicht', 
      count: bezahlteRechnungen.length,
      value: offeneLektionen > 0 ? `${offeneLektionen} Lektionen offen` : 'Leer',
      color: offeneLektionen <= 2 && offeneLektionen > 0 ? 'text-orange-600' : offeneLektionen === 0 ? 'text-red-600' : 'text-green-600'
    },
    { 
      id: 'dokumente', 
      icon: FileText, 
      label: 'Dateianhänge', 
      count: dokumente.length + (student.lernfahrausweis_foto ? 1 : 0) + (student.beleg_foto ? 1 : 0),
      color: 'text-blue-600'
    },
    { 
      id: 'ausbildungskarten', 
      icon: ClipboardCheck, 
      label: 'Ausbildungskarten',
      color: 'text-green-600'
    },
    { 
      id: 'fahrstunden', 
      icon: Calendar, 
      label: 'Fahrstundenübersicht',
      color: 'text-purple-600'
    },
    { 
      id: 'zahlungen', 
      icon: CreditCard, 
      label: 'Zahlungen', 
      count: zahlungen.length,
      value: `CHF ${totalZahlungen.toFixed(2)}`,
      color: 'text-emerald-600'
    },
    { 
      id: 'rechnungen', 
      icon: Receipt, 
      label: 'Rechnungen', 
      count: rechnungen.length,
      value: rechnungen.length > 0 ? `CHF ${rechnungen.reduce((sum, r) => sum + (r.betrag || 0), 0).toFixed(2)}` : '',
      color: 'text-orange-600'
    },
    { 
      id: 'pruefungen', 
      icon: ClipboardCheck, 
      label: 'Prüfungen',
      color: 'text-red-600'
    },
  ];

  // Render Section Content
  if (activeSection === 'abos') {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <AboUebersicht student={student} onBack={() => setActiveSection(null)} />
        </div>
      </div>
    );
  }

  if (activeSection === 'zahlungen') {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <ZahlungenSection student={student} onBack={() => setActiveSection(null)} />
        </div>
      </div>
    );
  }

  if (activeSection === 'dokumente') {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <DateiAnhaengeSection student={student} onBack={() => setActiveSection(null)} />
        </div>
      </div>
    );
  }

  if (activeSection === 'ausbildungskarten') {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-semibold">Ausbildungskarte - {student.vorname} {student.nachname}</h2>
            <Button variant="ghost" size="icon" onClick={() => setActiveSection(null)}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          <div className="p-4">
            <ManoeverList studentId={student.id} student={student} />
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'fahrstunden') {
    const now = new Date();
    const aboLektionen = {
      '5er_abo_aktion': 5, '5er_abo_normal': 5, '10er_abo': 10,
      '15er_abo': 15, '20er_abo': 20, 'einzellektion': 1,
      'doppellektion': 2, 'pruefung': 1
    };
    
    // Berechne gekaufte Lektionen aus Rechnungen
    const gekaufteLektionen = rechnungen
      .filter(r => r.status === 'bezahlt' || r.status === 'offen')
      .reduce((sum, r) => sum + (aboLektionen[r.abo_typ] || 0), 0);
    
    // Berechne gefahrene Lektionen (nur vergangene)
    const gefahreneLektionen = lessons
      .filter(lesson => {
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
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-semibold">Fahrstunden - {student.vorname} {student.nachname}</h2>
            <Button variant="ghost" size="icon" onClick={() => setActiveSection(null)}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          
          {/* Statistik */}
          <div className="p-4 grid grid-cols-3 gap-4 bg-slate-50 border-b border-slate-200">
            <div className="text-center">
              <p className="text-sm text-slate-600">Gekauft</p>
              <p className="text-2xl font-bold text-slate-900">{gekaufteLektionen}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-blue-600">Gefahren</p>
              <p className="text-2xl font-bold text-blue-900">{gefahreneLektionen}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-green-600">Offen</p>
              <p className="text-2xl font-bold text-green-900">{offeneLektionen}</p>
            </div>
          </div>
          
          <div className="p-4 space-y-2">
            {completedLessons.length === 0 ? (
              <p className="text-center text-slate-400 py-6">Keine Fahrstunden</p>
            ) : (
              completedLessons.map((lesson) => (
                <div key={lesson.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border">
                  <div>
                    <p className="font-medium">{new Date(lesson.datum).toLocaleDateString('de-CH')} - {lesson.uhrzeit}</p>
                    <p className="text-sm text-slate-500">{lesson.dauer} Min • {lesson.themen || '-'}</p>
                  </div>
                  <span className={`font-medium ${lesson.bezahlt ? 'text-green-600' : 'text-orange-600'}`}>
                    CHF {lesson.preis || 85}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'pruefungen') {
    return (
      <PruefungenSection 
        student={student} 
        onBack={() => setActiveSection(null)} 
      />
    );
  }

  if (activeSection === 'rechnungen') {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-semibold">Rechnungen - {student.vorname} {student.nachname}</h2>
            <Button variant="ghost" size="icon" onClick={() => setActiveSection(null)}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          <div className="p-4">
            <RechnungenSection student={student} />
          </div>
        </div>
      </div>
    );
  }

  // Main Overview
  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-xl font-bold text-white">
                {student.vorname[0]}{student.nachname[0]}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{student.vorname} {student.nachname}</h2>
                <p className="text-sm text-slate-500">{student.email || student.telefon || '-'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowEditDialog(true)}>
                <Edit2 className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* Führerscheinklasse */}
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <span className="text-slate-600">Führerscheinklassen</span>
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                {student.fuehrerscheinklasse}
              </span>
            </div>

            {/* Menu Items */}
            <div className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className="w-full flex items-center justify-between p-4 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-5 h-5 ${item.color}`} />
                      <span className="font-medium text-slate-900">
                        {item.label}
                        {item.count !== undefined && (
                          <span className="text-slate-400 ml-1">({item.count})</span>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.value && (
                        <span className="text-slate-600 text-sm">{item.value}</span>
                      )}
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    </div>
                  </button>
                );
              })}

              {/* Saldo */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <Wallet className="w-5 h-5 text-slate-600" />
                  <span className="font-medium text-slate-900">Saldo</span>
                </div>
                <span className={`text-lg font-bold ${saldo >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  CHF {saldo.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Archivieren & Löschen Buttons */}
            <div className="pt-6 border-t border-slate-200 space-y-2">
              {!student.archiviert && (
                <Button
                  variant="outline"
                  onClick={handleArchive}
                  className="w-full text-amber-600 border-amber-300 hover:bg-amber-50"
                >
                  <Archive className="w-4 h-4 mr-2" />
                  Schüler archivieren
                </Button>
              )}
              <Button
                variant="outline"
                onClick={handleDelete}
                className="w-full text-red-600 border-red-300 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Schüler löschen
              </Button>
            </div>
          </div>
        </div>
      </div>

      {showEditDialog && (
        <StudentDialog
          student={student}
          onClose={() => setShowEditDialog(false)}
          onSave={(data) => updateStudentMutation.mutate({ id: student.id, data })}
        />
      )}

      {showPrintView && (
        <StudentPrintView
          student={student}
          onClose={() => setShowPrintView(false)}
        />
      )}
    </>
  );
}