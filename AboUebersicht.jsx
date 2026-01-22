import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Package, CheckCircle, AlertTriangle, Plus, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import RechnungDialog from './RechnungDialog';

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

export default function AboUebersicht({ student, onBack }) {
  const [showRechnungDialog, setShowRechnungDialog] = useState(false);
  const queryClient = useQueryClient();

  const { data: rechnungen = [] } = useQuery({
    queryKey: ['rechnungen', student.id],
    queryFn: () => base44.entities.Rechnung.filter({ student_id: student.id })
  });

  const { data: lessons = [] } = useQuery({
    queryKey: ['lessons', student.id],
    queryFn: () => base44.entities.Fahrstunde.filter({ student_id: student.id })
  });

  const createRechnungMutation = useMutation({
    mutationFn: (data) => base44.entities.Rechnung.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rechnungen'] });
      setShowRechnungDialog(false);
    }
  });

  // Berechne Abo-Status
  const getAboStatus = () => {
    const now = new Date();
    
    // Hole ALLE Rechnungen (bezahlt und offen) (chronologisch)
    const alleRechnungen = rechnungen
      .filter(r => r.status === 'bezahlt' || r.status === 'offen')
      .sort((a, b) => new Date(a.datum) - new Date(b.datum));

    // Hole ALLE gefahrenen Lektionen (chronologisch, nur vergangene)
    const alleLessons = lessons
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
      .sort((a, b) => {
        const dateA = new Date(a.datum + ' ' + a.uhrzeit);
        const dateB = new Date(b.datum + ' ' + b.uhrzeit);
        return dateA - dateB;
      });

    const gesamtLektionen = alleLessons.reduce((sum, lesson) => {
      return sum + Math.ceil(lesson.dauer / 45);
    }, 0);

    // Verteile die gefahrenen Lektionen auf die Abos
    let verbrauchteLektionen = 0;
    const aboStatusList = [];

    alleRechnungen.forEach(rechnung => {
      const gekaufteLektionen = aboLektionen[rechnung.abo_typ] || 0;
      
      const gefahreneFuerDiesesAbo = Math.min(
        gekaufteLektionen,
        Math.max(0, gesamtLektionen - verbrauchteLektionen)
      );
      const offeneFuerDiesesAbo = gekaufteLektionen - gefahreneFuerDiesesAbo;
      
      verbrauchteLektionen += gefahreneFuerDiesesAbo;

      // Status bestimmen
      let status = 'aufgebraucht';
      let statusColor = 'bg-slate-100 text-slate-600';
      let statusIcon = CheckCircle;
      
      if (offeneFuerDiesesAbo > 0) {
        if (offeneFuerDiesesAbo <= 2) {
          status = 'fast_leer';
          statusColor = 'bg-orange-100 text-orange-700';
          statusIcon = AlertTriangle;
        } else {
          status = 'aktiv';
          statusColor = 'bg-green-100 text-green-700';
          statusIcon = Package;
        }
      }

      aboStatusList.push({
        rechnung,
        gekaufteLektionen,
        gefahreneLektionen: gefahreneFuerDiesesAbo,
        offeneLektionen: offeneFuerDiesesAbo,
        status,
        statusColor,
        statusIcon
      });
    });

    return {
      aboList: aboStatusList,
      gesamtLektionenGefahren: gesamtLektionen,
      hatKeinAbo: alleRechnungen.length === 0
    };
  };

  const { aboList, gesamtLektionenGefahren, hatKeinAbo } = getAboStatus();

  const getStatusText = (status) => {
    switch (status) {
      case 'aktiv': return 'Aktiv';
      case 'fast_leer': return '⚠️ Fast leer';
      case 'aufgebraucht': return '✅ Aufgebraucht';
      default: return '-';
    }
  };

  return (
    <>
      <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onBack}
            className="text-white hover:bg-white/20"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-xl font-bold">Abo-Übersicht</h2>
            <p className="text-blue-100 text-sm">{student.vorname} {student.nachname}</p>
          </div>
        </div>
        <Button
          onClick={() => setShowRechnungDialog(true)}
          className="bg-white text-blue-600 hover:bg-blue-50"
        >
          <Plus className="w-4 h-4 mr-2" />
          Neues Abo
        </Button>
      </div>

      <div className="p-6 space-y-6">
        {/* Zusammenfassung */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-blue-600 text-sm font-medium mb-1">Gesamte Lektionen</p>
            <p className="text-2xl font-bold text-blue-900">{gesamtLektionenGefahren}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-green-600 text-sm font-medium mb-1">Aktive Abos</p>
            <p className="text-2xl font-bold text-green-900">
              {aboList.filter(a => a.status === 'aktiv' || a.status === 'fast_leer').length}
            </p>
          </div>
          <div className="bg-orange-50 rounded-lg p-4">
            <p className="text-orange-600 text-sm font-medium mb-1">Fast aufgebraucht</p>
            <p className="text-2xl font-bold text-orange-900">
              {aboList.filter(a => a.status === 'fast_leer').length}
            </p>
          </div>
        </div>

        {/* Abo-Liste */}
        <div className="space-y-3">
          <h3 className="font-semibold text-slate-900 text-lg">Alle Abos (chronologisch)</h3>
          
          {hatKeinAbo && (
            <div className="text-center py-12 bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
              <Package className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <p className="text-slate-600 font-medium mb-1">Kein Abo vorhanden</p>
              <p className="text-slate-500 text-sm mb-4">
                Erstellen Sie ein Abo, um Fahrstunden zu verwalten
              </p>
              <Button onClick={() => setShowRechnungDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Erstes Abo erstellen
              </Button>
            </div>
          )}

          {aboList.map((abo, index) => {
            const Icon = abo.statusIcon;
            return (
              <div
                key={abo.rechnung.id}
                className="bg-white rounded-xl border-2 border-slate-200 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-700">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">
                        {aboLabels[abo.rechnung.abo_typ] || abo.rechnung.abo_typ}
                      </h4>
                      <p className="text-sm text-slate-500">
                        Gekauft: {format(new Date(abo.rechnung.datum), 'dd. MMMM yyyy', { locale: de })}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${abo.statusColor}`}>
                    {getStatusText(abo.status)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-slate-50 rounded-lg">
                    <p className="text-xs text-slate-600 mb-1">Gekauft</p>
                    <p className="text-lg font-bold text-slate-900">{abo.gekaufteLektionen}</p>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs text-blue-600 mb-1">Gefahren</p>
                    <p className="text-lg font-bold text-blue-900">{abo.gefahreneLektionen}</p>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-xs text-green-600 mb-1">Offen</p>
                    <p className="text-lg font-bold text-green-900">{abo.offeneLektionen}</p>
                  </div>
                </div>

                {/* Fortschrittsbalken */}
                <div className="mt-3">
                  <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        abo.status === 'aufgebraucht' 
                          ? 'bg-slate-400' 
                          : abo.status === 'fast_leer'
                          ? 'bg-orange-500'
                          : 'bg-green-500'
                      }`}
                      style={{
                        width: `${(abo.gefahreneLektionen / abo.gekaufteLektionen) * 100}%`
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showRechnungDialog && (
        <RechnungDialog
          student={student}
          onClose={() => setShowRechnungDialog(false)}
          onSave={(data) => createRechnungMutation.mutate({
            ...data,
            student_id: student.id,
            status: 'offen'
          })}
        />
      )}
    </>
  );
}