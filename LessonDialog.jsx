import React, { useState } from 'react';
import { X, Trash2, Receipt, FileText, ClipboardCheck, Calendar, CreditCard, Wallet, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AboUebersicht from '../students/AboUebersicht';
import ZahlungenSection from '../students/ZahlungenSection';
import DateiAnhaengeSection from '../students/DateiAnhaengeSection';
import PruefungenSection from '../students/PruefungenSection';
import RechnungenSection from '../students/RechnungenSection';
import ManoeverList from '../students/ManoeverList';

export default function LessonDialog({ lesson, students, onClose, onSave, onDelete }) {
  const [activeSection, setActiveSection] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [formData, setFormData] = useState({
    student_id: '',
    datum: '',
    uhrzeit: '',
    dauer: 45,
    lektionen: '1', // 1 = Einzellektion, 2 = Doppellektion, 3 = 3 Lektionen
    typ: 'normal',
    status: 'geplant',
    themen: '',
    notizen: '',
    bewertung: null,
    bezahlt: false,
    preis: 85,
    treffpunkt: '',
    ...lesson,
  });

  // Setze initiale Lektionen basierend auf Dauer
  useState(() => {
    if (lesson?.dauer) {
      const lekt = Math.round(lesson.dauer / 45).toString();
      setFormData(prev => ({ ...prev, lektionen: lekt }));
    }
  }, [lesson]);
  
  const lessonId = lesson?.id || formData?.id;

  const currentStudent = students.find(s => s.id === formData.student_id);

  const { data: lessons = [] } = useQuery({
    queryKey: ['lessons', currentStudent?.id],
    queryFn: () => base44.entities.Fahrstunde.filter({ student_id: currentStudent.id }, '-datum'),
    enabled: !!currentStudent?.id
  });

  const { data: zahlungen = [] } = useQuery({
    queryKey: ['zahlungen', currentStudent?.id],
    queryFn: () => base44.entities.Zahlung.filter({ student_id: currentStudent.id }),
    enabled: !!currentStudent?.id
  });

  const { data: rechnungen = [] } = useQuery({
    queryKey: ['rechnungen', currentStudent?.id],
    queryFn: () => base44.entities.Rechnung.filter({ student_id: currentStudent.id }),
    enabled: !!currentStudent?.id
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const filteredStudents = students.filter(student => {
    const fullName = `${student.vorname} ${student.nachname}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase());
  });

  const selectedStudent = students.find(s => s.id === formData.student_id);

  // Berechnungen
  const totalZahlungen = zahlungen.reduce((sum, z) => sum + (z.betrag || 0), 0);
  const saldo = currentStudent?.saldo || 0;
  const dokumente = currentStudent?.dokumente || [];
  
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
      count: dokumente.length + (currentStudent?.lernfahrausweis_foto ? 1 : 0) + (currentStudent?.beleg_foto ? 1 : 0),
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
  if (activeSection === 'abos' && currentStudent) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <AboUebersicht student={currentStudent} onBack={() => setActiveSection(null)} />
        </div>
      </div>
    );
  }

  if (activeSection === 'zahlungen' && currentStudent) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <ZahlungenSection student={currentStudent} onBack={() => setActiveSection(null)} />
        </div>
      </div>
    );
  }

  if (activeSection === 'dokumente' && currentStudent) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <DateiAnhaengeSection student={currentStudent} onBack={() => setActiveSection(null)} />
        </div>
      </div>
    );
  }

  if (activeSection === 'ausbildungskarten' && currentStudent) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-semibold">Ausbildungskarte - {currentStudent.vorname} {currentStudent.nachname}</h2>
            <Button variant="ghost" size="icon" onClick={() => setActiveSection(null)}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          <div className="p-4">
            <ManoeverList studentId={currentStudent.id} student={currentStudent} />
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'fahrstunden' && currentStudent) {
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
    const completedLessons = lessons.filter(l => l.status === 'abgeschlossen');
    
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-semibold">Fahrstunden - {currentStudent.vorname} {currentStudent.nachname}</h2>
            <Button variant="ghost" size="icon" onClick={() => setActiveSection(null)}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          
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

  if (activeSection === 'pruefungen' && currentStudent) {
    return (
      <PruefungenSection student={currentStudent} onBack={() => setActiveSection(null)} />
    );
  }

  if (activeSection === 'rechnungen' && currentStudent) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-semibold">Rechnungen - {currentStudent.vorname} {currentStudent.nachname}</h2>
            <Button variant="ghost" size="icon" onClick={() => setActiveSection(null)}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          <div className="p-4">
            <RechnungenSection student={currentStudent} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {lesson ? 'Fahrstunde bearbeiten' : 'Neue Fahrstunde'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-2 relative">
            <Label>Schüler *</Label>
            <div className="relative">
              <Input
                required
                placeholder="Schüler suchen..."
                value={selectedStudent ? `${selectedStudent.vorname} ${selectedStudent.nachname}` : searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowDropdown(true);
                  setFormData({ ...formData, student_id: '' });
                }}
                onFocus={() => setShowDropdown(true)}
              />
              
              {showDropdown && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {filteredStudents.length === 0 ? (
                    <div className="p-3 text-center text-slate-500 text-sm">
                      Kein Schüler gefunden
                    </div>
                  ) : (
                    filteredStudents.map((student) => (
                      <button
                        key={student.id}
                        type="button"
                        className="w-full text-left px-4 py-2 hover:bg-slate-100 transition-colors border-b border-slate-100 last:border-0"
                        onClick={() => {
                          setFormData({ ...formData, student_id: student.id });
                          setSearchTerm('');
                          setShowDropdown(false);
                        }}
                      >
                        <div className="font-medium text-slate-900">
                          {student.vorname} {student.nachname}
                        </div>
                        {student.email && (
                          <div className="text-xs text-slate-500">{student.email}</div>
                        )}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Datum *</Label>
              <Input
                required
                type="date"
                value={formData.datum}
                onChange={(e) => setFormData({ ...formData, datum: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Uhrzeit *</Label>
              <Input
                required
                type="time"
                step="60"
                value={formData.uhrzeit}
                onChange={(e) => setFormData({ ...formData, uhrzeit: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Dauer</Label>
            <Select
              value={formData.lektionen || '1'}
              onValueChange={(value) => {
                let dauer;
                let typ = formData.typ;
                if (value === 'pruefung') {
                  dauer = 45;
                  typ = 'pruefungsfahrt';
                  setFormData({ ...formData, lektionen: value, dauer: dauer, typ: typ, preis: 0 });
                } else if (value === 'kostenlos') {
                  dauer = 45;
                  setFormData({ ...formData, lektionen: value, dauer: dauer, preis: 0 });
                } else {
                  dauer = parseInt(value) * 45;
                  setFormData({ ...formData, lektionen: value, dauer: dauer });
                }
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Einzellektion (45 Min.)</SelectItem>
                <SelectItem value="2">Doppellektion (90 Min.)</SelectItem>
                <SelectItem value="3">3 Lektionen (135 Min.)</SelectItem>
                <SelectItem value="pruefung">Prüfung (45 Min.)</SelectItem>
                <SelectItem value="kostenlos">Kostenlos (45 Min.)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Treffpunkt</Label>
            <Input
              placeholder="z.B. Bahnhof Zürich, Haupteingang"
              value={formData.treffpunkt || ''}
              onChange={(e) => setFormData({ ...formData, treffpunkt: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Themen & Manöver</Label>
            <Textarea
              value={formData.themen}
              onChange={(e) => setFormData({ ...formData, themen: e.target.value })}
              placeholder="z.B. Einparken, Spurwechsel, Kreisverkehr..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label>Notizen</Label>
            <Textarea
              value={formData.notizen}
              onChange={(e) => setFormData({ ...formData, notizen: e.target.value })}
              rows={3}
            />
          </div>

          {/* Schüler-Infos nach Notizen */}
          {currentStudent && (
            <div className="border-t border-slate-200 pt-6 space-y-2">
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Schüler-Informationen</h3>
              
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className="w-full flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-5 h-5 ${item.color}`} />
                      <span className="font-medium text-slate-900 text-sm">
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
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </button>
                );
              })}

              {/* Saldo */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Wallet className="w-5 h-5 text-slate-600" />
                  <span className="font-medium text-slate-900 text-sm">Saldo</span>
                </div>
                <span className={`text-base font-bold ${saldo >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  CHF {saldo.toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {formData.status === 'abgeschlossen' && (
            <div className="space-y-2">
              <Label>Bewertung (1-5)</Label>
              <Input
                type="number"
                min="1"
                max="5"
                value={formData.bewertung || ''}
                onChange={(e) => setFormData({ ...formData, bewertung: parseInt(e.target.value) })}
              />
            </div>
          )}

          <div className="flex justify-between gap-3">
            {lessonId && onDelete && (
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  if (window.confirm('Fahrstunde wirklich löschen?')) {
                    onDelete(lessonId);
                  }
                }}
                className="text-red-600 border-red-300 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Löschen
              </Button>
            )}
            <div className="flex gap-3 ml-auto">
              <Button type="button" variant="outline" onClick={onClose}>
                Abbrechen
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {lesson ? 'Speichern' : 'Erstellen'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}