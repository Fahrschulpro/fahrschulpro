import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format, startOfWeek, addDays, isSameDay, addWeeks, subWeeks } from 'date-fns';
import { de } from 'date-fns/locale';
import LessonDialog from '../components/lessons/LessonDialog';
import ZeiterfassungStats from '../components/kalender/ZeiterfassungStats';
import DuplicateCleanup from '../components/kalender/DuplicateCleanup';

export default function Kalender() {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [showLessonDialog, setShowLessonDialog] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [showDuplicateCleanup, setShowDuplicateCleanup] = useState(false);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: lessons = [], isLoading: lessonsLoading } = useQuery({
    queryKey: ['lessons', user?.email],
    queryFn: async () => {
      return await base44.entities.Fahrstunde.filter({ created_by: user.email }, '-datum');
    },
    staleTime: 30000,
    refetchInterval: 30000,
    refetchOnWindowFocus: false,
    enabled: !!user?.email
  });

  const { data: students = [], isLoading: studentsLoading } = useQuery({
    queryKey: ['students', user?.email],
    queryFn: async () => {
      return await base44.entities.Student.filter({ created_by: user.email });
    },
    staleTime: 60000,
    refetchOnWindowFocus: false,
    enabled: !!user?.email
  });

  const { data: rechnungen = [] } = useQuery({
    queryKey: ['rechnungen', user?.email],
    queryFn: async () => {
      return await base44.entities.Rechnung.filter({ created_by: user.email });
    },
    staleTime: 60000,
    refetchOnWindowFocus: false,
    enabled: !!user?.email
  });

  const createLessonMutation = useMutation({
    mutationFn: async (lessonData) => {
      const createdLesson = await base44.entities.Fahrstunde.create(lessonData);
      return { createdLesson, lessonData };
    },
    onMutate: () => {
      // Dialog sofort schliessen für bessere UX
      setShowLessonDialog(false);
      setSelectedLesson(null);
      setSelectedDate(null);
    },
    onSuccess: async ({ createdLesson, lessonData }) => {
      // Sofort Kalender aktualisieren
      queryClient.refetchQueries({ queryKey: ['lessons'] });
      
      // E-Mail-Bestätigung an Schüler senden (von Geschäftsmail)
      const student = students.find(s => s.id === lessonData.student_id);
      if (student?.email) {
        const datum = format(new Date(lessonData.datum), 'dd.MM.yyyy', { locale: de });
        const treffpunkt = lessonData.treffpunkt || student.treffpunkt || 'Wird noch bekannt gegeben';
        const firmenname = user?.firmenname || 'Ihre Fahrschule';
        
        base44.functions.invoke('sendEmailIonos', {
          from_name: firmenname,
          to: student.email,
          subject: `Fahrstunde bestätigt - ${datum}`,
          body: `Hallo ${student.vorname},\n\nIhre Fahrstunde wurde erfolgreich gebucht:\n\n📅 Datum: ${datum}\n🕐 Uhrzeit: ${lessonData.uhrzeit} Uhr\n⏱️ Dauer: ${lessonData.dauer} Minuten\n📍 Treffpunkt: ${treffpunkt}\n\nWir freuen uns auf die Fahrstunde mit Ihnen!\n\nMit freundlichen Grüssen\n${firmenname}`
        }).catch(() => {}); // E-Mail-Fehler ignorieren
      }
      
      if (lessonData.status === 'abgeschlossen' && student) {
        const lektionen = Math.ceil(lessonData.dauer / 45);
        const neueLektionen = Math.max(0, (student.verfuegbare_lektionen || 0) - lektionen);
        await base44.entities.Student.update(student.id, {
          verfuegbare_lektionen: neueLektionen,
          anzahl_fahrstunden: (student.anzahl_fahrstunden || 0) + 1
        });
        queryClient.invalidateQueries({ queryKey: ['students'] });
      }
      
      // Saldo aktualisieren
      if (student) {
        try {
          await base44.functions.invoke('updateStudentSaldo', { student_id: student.id });
          queryClient.invalidateQueries({ queryKey: ['students'] });
        } catch (error) {
          console.error('Saldo-Update Fehler:', error);
        }
      }
    }
  });

  const updateLessonMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const oldLesson = lessons.find(l => l.id === id);
      const updatedLesson = await base44.entities.Fahrstunde.update(id, data);
      return { updatedLesson, oldLesson, data };
    },
    onMutate: () => {
      // Dialog sofort schliessen für bessere UX
      setShowLessonDialog(false);
      setSelectedLesson(null);
      setSelectedDate(null);
    },
    onSuccess: async ({ updatedLesson, oldLesson, data }) => {
      // Sofort Kalender aktualisieren
      queryClient.refetchQueries({ queryKey: ['lessons'] });
      
      // Student-Update im Hintergrund
      if (oldLesson?.status !== 'abgeschlossen' && data.status === 'abgeschlossen') {
        const student = students.find(s => s.id === data.student_id);
        if (student) {
          const lektionen = Math.ceil(data.dauer / 45);
          const neueLektionen = Math.max(0, (student.verfuegbare_lektionen || 0) - lektionen);
          await base44.entities.Student.update(student.id, {
            verfuegbare_lektionen: neueLektionen,
            anzahl_fahrstunden: (student.anzahl_fahrstunden || 0) + 1
          });
          queryClient.invalidateQueries({ queryKey: ['students'] });
        }
      } else if (oldLesson?.status === 'abgeschlossen' && data.status !== 'abgeschlossen') {
        const student = students.find(s => s.id === data.student_id);
        if (student) {
          const lektionen = Math.ceil(oldLesson.dauer / 45);
          await base44.entities.Student.update(student.id, {
            verfuegbare_lektionen: (student.verfuegbare_lektionen || 0) + lektionen,
            anzahl_fahrstunden: Math.max(0, (student.anzahl_fahrstunden || 0) - 1)
          });
          queryClient.invalidateQueries({ queryKey: ['students'] });
        }
      }
      
      // Saldo aktualisieren
      const student = students.find(s => s.id === data.student_id);
      if (student) {
        try {
          await base44.functions.invoke('updateStudentSaldo', { student_id: student.id });
          queryClient.invalidateQueries({ queryKey: ['students'] });
        } catch (error) {
          console.error('Saldo-Update Fehler:', error);
        }
      }
    }
  });

  const deleteLessonMutation = useMutation({
    mutationFn: async (id) => {
      await base44.entities.Fahrstunde.delete(id);
    },
    onMutate: async (id) => {
      // Optimistic update: sofort aus Cache entfernen
      await queryClient.cancelQueries({ queryKey: ['lessons', user?.email] });
      const previousLessons = queryClient.getQueryData(['lessons', user?.email]);
      queryClient.setQueryData(['lessons', user?.email], (old) => 
        old?.filter(lesson => lesson.id !== id) || []
      );
      setShowLessonDialog(false);
      setSelectedLesson(null);
      return { previousLessons };
    },
    onError: (err, id, context) => {
      // Bei Fehler: Rollback
      queryClient.setQueryData(['lessons', user?.email], context.previousLessons);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['lessons'] });
    }
  });

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Kalender von 6:00 bis 24:00 Uhr (18 Stunden)
  const START_HOUR = 6;
  const END_HOUR = 24;
  const HOUR_HEIGHT = 40; // Pixel pro Stunde (kompakter)

  const getStudentName = (studentId) => {
    const student = students.find(s => s.id === studentId);
    return student ? `${student.vorname} ${student.nachname}` : 'Unbekannt';
  };

  // Berechne verfügbare Lektionen basierend auf Abos und gefahrenen Lektionen
  const getStudentRestLektionen = (studentId) => {
    const now = new Date();
    
    const aboLektionen = {
      '5er_abo_aktion': 5,
      '5er_abo_normal': 5,
      '10er_abo': 10,
      '15er_abo': 15,
      '20er_abo': 20,
      'einzellektion': 1,
      'doppellektion': 2,
      'pruefung': 1
    };
    
    // Hole ALLE Rechnungen (bezahlt und offen) für diesen Schüler
    const studentRechnungen = rechnungen
      .filter(r => r.student_id === studentId && (r.status === 'bezahlt' || r.status === 'offen'))
      .sort((a, b) => new Date(a.datum) - new Date(b.datum));
    
    // Berechne gekaufte Lektionen
    const gekaufteLektionen = studentRechnungen.reduce((sum, r) => {
      return sum + (aboLektionen[r.abo_typ] || 0);
    }, 0);
    
    // Hole ALLE gefahrenen Lektionen (nur vergangene und abgeschlossene)
    const gefahreneLektionen = lessons
      .filter(lesson => {
        if (lesson.student_id !== studentId) return false;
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
      .reduce((sum, lesson) => {
        return sum + Math.ceil(lesson.dauer / 45);
      }, 0);
    
    return Math.max(0, gekaufteLektionen - gefahreneLektionen);
  };

  const getStudentAbo = (studentId) => {
    const student = students.find(s => s.id === studentId);
    if (!student?.abo_typ) return '';
    const aboLabels = {
      '5er_abo_aktion': '5er Abo',
      '5er_abo_normal': '5er Abo',
      '10er_abo': '10er Abo',
      '15er_abo': '15er Abo',
      '20er_abo': '20er Abo',
      'einzellektion': 'Einzel',
      'doppellektion': 'Doppel',
      'pruefung': 'Prüfung'
    };
    return aboLabels[student.abo_typ] || student.abo_typ;
  };

  const statusColors = {
    geplant: 'bg-blue-500 border-blue-600',
    abgeschlossen: 'bg-green-500 border-green-600',
    abgesagt: 'bg-red-400 border-red-500'
  };

  const getLessonColor = (lesson) => {
    if (lesson.typ === 'pruefungsfahrt') {
      return 'bg-orange-500 border-orange-600';
    }
    return statusColors[lesson.status];
  };

  const getLessonsForDay = (day) => {
    return lessons.filter(lesson => isSameDay(new Date(lesson.datum), day));
  };

  // Berechne Position und Höhe einer Lektion
  const getLessonStyle = (lesson) => {
    const [hours, minutes] = (lesson.uhrzeit || '08:00').split(':').map(Number);
    const startMinutes = (hours - START_HOUR) * 60 + minutes;
    const durationMinutes = lesson.dauer || 90;
    
    const top = (startMinutes / 60) * HOUR_HEIGHT;
    const height = (durationMinutes / 60) * HOUR_HEIGHT;
    
    return {
      top: `${top}px`,
      height: `${Math.max(height, 30)}px` // Mindesthöhe 30px
    };
  };

  const handleAddLesson = (date, hour = null) => {
    setSelectedDate(date);
    const time = hour !== null ? `${hour.toString().padStart(2, '0')}:00` : null;
    setSelectedLesson(time ? { datum: format(date, 'yyyy-MM-dd'), uhrzeit: time } : null);
    setShowLessonDialog(true);
  };

  const handleEditLesson = (lesson) => {
    setSelectedLesson(lesson);
    setShowLessonDialog(true);
  };

  const handleSaveLesson = (data) => {
    // Wenn die Fahrstunde eine ID hat, dann Update (nicht neu erstellen)
    const lessonId = selectedLesson?.id || data?.id;
    
    if (lessonId) {
      updateLessonMutation.mutate({
        id: lessonId,
        data
      });
    } else {
      const lessonData = {
        ...data,
        datum: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : data.datum,
        uhrzeit: data.uhrzeit || selectedLesson?.uhrzeit
      };
      createLessonMutation.mutate(lessonData);
    }
  };

  const isLoading = lessonsLoading || studentsLoading;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Wochenkalender</h1>
          <p className="text-slate-500">
            {format(weekStart, 'd. MMMM', { locale: de })} - {format(addDays(weekStart, 6), 'd. MMMM yyyy', { locale: de })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowDuplicateCleanup(true)}
            className="text-amber-600 border-amber-300 hover:bg-amber-50"
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Duplikate
          </Button>
          <Button
            variant="outline"
            onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            onClick={() => setCurrentWeek(new Date())}
          >
            Heute
          </Button>
          <Button
            variant="outline"
            onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <ZeiterfassungStats lessons={lessons} currentDate={currentWeek} />

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Header mit Tagen Mo-So */}
              <div className="flex border-b border-slate-200 sticky top-0 bg-white z-20">
                <div className="w-14 flex-shrink-0 p-1 border-r border-slate-200 bg-slate-50">
                  <span className="text-xs font-medium text-slate-500"></span>
                </div>
                {weekDays.map((day, index) => {
                  const isToday = isSameDay(day, new Date());
                  const dayNames = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
                  return (
                    <div
                      key={index}
                      className={`flex-1 py-1 px-1 text-center border-r border-slate-200 ${
                        isToday ? 'bg-blue-50' : 'bg-slate-50'
                      }`}
                    >
                      <div className={`text-xs font-medium ${isToday ? 'text-blue-600' : 'text-slate-500'}`}>
                        {dayNames[index]}
                      </div>
                      <div className={`text-base font-bold ${isToday ? 'text-blue-700' : 'text-slate-900'}`}>
                        {format(day, 'd')}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Kalender-Grid */}
              <div className="flex">
                {/* Zeitachse */}
                <div className="w-14 flex-shrink-0 border-r border-slate-200 bg-slate-50">
                  {Array.from({ length: END_HOUR - START_HOUR }, (_, i) => (
                    <div
                      key={i}
                      className="border-b border-slate-100 text-xs text-slate-400 text-right pr-1 flex items-start justify-end"
                      style={{ height: `${HOUR_HEIGHT}px` }}
                    >
                      <span className="text-[10px] -mt-1">{(START_HOUR + i).toString().padStart(2, '0')}:00</span>
                    </div>
                  ))}
                </div>

                {/* Tages-Spalten */}
                {weekDays.map((day, dayIndex) => {
                  const dayLessons = getLessonsForDay(day);
                  const isToday = isSameDay(day, new Date());

                  return (
                    <div
                      key={dayIndex}
                      className={`flex-1 border-r border-slate-200 relative ${isToday ? 'bg-blue-50/30' : ''}`}
                      style={{ height: `${(END_HOUR - START_HOUR) * HOUR_HEIGHT}px` }}
                    >
                      {/* Stundenlinien */}
                      {Array.from({ length: END_HOUR - START_HOUR }, (_, i) => (
                        <div
                          key={i}
                          className="absolute left-0 right-0 border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                          style={{ 
                            top: `${i * HOUR_HEIGHT}px`, 
                            height: `${HOUR_HEIGHT}px` 
                          }}
                          onClick={() => handleAddLesson(day, START_HOUR + i)}
                        >
                          <div className="opacity-0 hover:opacity-100 h-full flex items-center justify-center">
                            <Plus className="w-4 h-4 text-slate-400" />
                          </div>
                        </div>
                      ))}

                      {/* Termine */}
                      {dayLessons.map((lesson) => {
                        const style = getLessonStyle(lesson);
                        const dauer = lesson.dauer || 90;
                        const lektionen = Math.round(dauer / 45); // 45=1, 90=2, 135=3
                        const studentName = getStudentName(lesson.student_id);
                        const studentAbo = getStudentAbo(lesson.student_id);

                        // Zeige aktuelle verfügbare Lektionen
                        const verfuegbareLektionen = getStudentRestLektionen(lesson.student_id);

                        return (
                          <div
                            key={lesson.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditLesson(lesson);
                            }}
                            className={`absolute left-0.5 right-0.5 ${getLessonColor(lesson)} text-white rounded p-1 cursor-pointer hover:opacity-90 transition-opacity overflow-hidden shadow-sm border-l-2 z-10`}
                            style={style}
                          >
                            <div className="text-[10px] font-bold truncate leading-tight">
                              {studentName}
                            </div>
                            <div className="text-[9px] opacity-90 truncate leading-tight">
                              {lesson.uhrzeit?.substring(0, 5)} • {lektionen}L
                            </div>
                            <div className={`text-[9px] leading-tight ${verfuegbareLektionen <= 2 ? 'text-yellow-200' : ''}`}>
                              Rest: {verfuegbareLektionen}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {showDuplicateCleanup && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="max-w-lg w-full">
            <DuplicateCleanup 
              lessons={lessons} 
              students={students}
              onComplete={() => setShowDuplicateCleanup(false)}
            />
            <Button 
              variant="outline" 
              className="w-full mt-4 bg-white"
              onClick={() => setShowDuplicateCleanup(false)}
            >
              Schliessen
            </Button>
          </div>
        </div>
      )}

      {showLessonDialog && (
        <LessonDialog
          lesson={selectedLesson}
          students={students}
          onClose={() => {
            setShowLessonDialog(false);
            setSelectedLesson(null);
            setSelectedDate(null);
          }}
          onSave={handleSaveLesson}
          onDelete={(id) => deleteLessonMutation.mutate(id)}
        />
      )}
    </div>
  );
}