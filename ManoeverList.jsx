import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, subDays, addDays } from 'date-fns';
import { de } from 'date-fns/locale';
import { ChevronDown, ChevronUp, Paperclip, FileDown, ChevronLeft, ChevronRight, Calendar, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ManoeverBewertungDialog from './ManoeverBewertungDialog';
import ManoeverLerninhaltDialog from './ManoeverLerninhaltDialog';
import AusbildungskarteExport from './AusbildungskarteExport';

const bewertungsColors = {
  0: 'bg-slate-100 text-slate-400',
  1: 'bg-red-100 text-red-700',
  2: 'bg-orange-100 text-orange-700',
  3: 'bg-yellow-100 text-yellow-700',
  4: 'bg-lime-100 text-lime-700',
  5: 'bg-green-100 text-green-700'
};

export default function ManoeverList({ studentId, student }) {
  const [expandedCategories, setExpandedCategories] = useState(['vorschulung', 'grundschulung', 'hauptschulung', 'perfektionsschulung', 'fahrmanöver']);
  const [selectedCell, setSelectedCell] = useState(null);
  const [selectedLerninhalt, setSelectedLerninhalt] = useState(null);
  const [showExport, setShowExport] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0); // 0 = aktuelle Woche, -1 = letzte Woche, etc.
  const queryClient = useQueryClient();

  const { data: bewertungen = [] } = useQuery({
    queryKey: ['manoever-bewertungen', studentId],
    queryFn: () => base44.entities.ManoeverBewertung.filter({ student_id: studentId })
  });

  const { data: lerninhalte = [] } = useQuery({
    queryKey: ['lerninhalte'],
    queryFn: () => base44.entities.Lerninhalt.list()
  });

  const createBewertungMutation = useMutation({
    mutationFn: (data) => base44.entities.ManoeverBewertung.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['manoever-bewertungen', studentId] });
      setSelectedCell(null);
    }
  });

  const updateBewertungMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ManoeverBewertung.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['manoever-bewertungen', studentId] });
      setSelectedCell(null);
    }
  });

  const deleteBewertungMutation = useMutation({
    mutationFn: (id) => base44.entities.ManoeverBewertung.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['manoever-bewertungen', studentId] });
      setSelectedCell(null);
    }
  });

  const dates = useMemo(() => {
    const baseDate = addDays(new Date(), weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(baseDate, i);
      return format(date, 'yyyy-MM-dd');
    });
  }, [weekOffset]);

  const getBewertungForCell = (manoever, datum) => {
    return bewertungen.find(b => b.manoever === manoever && b.datum === datum);
  };

  const getLerninhaltForManoever = (manoeverKey) => {
    return lerninhalte.find(l => l.manoever === manoeverKey);
  };

  const handleCellClick = (manoever, datum) => {
    setSelectedCell({ manoever, datum });
  };

  const handleLerninhaltClick = (manoeverKey, manoeverTitle) => {
    const lerninhalt = getLerninhaltForManoever(manoeverKey);
    setSelectedLerninhalt({ key: manoeverKey, title: manoeverTitle, data: lerninhalt });
  };

  const handleSaveBewertung = (data) => {
    const existingBewertung = getBewertungForCell(selectedCell.manoever, selectedCell.datum);
    
    // Wenn Bewertung 0 ist und es eine existierende Bewertung gibt, lösche sie
    if (data.bewertung === 0 && existingBewertung) {
      deleteBewertungMutation.mutate(existingBewertung.id);
      return;
    }
    
    // Wenn Bewertung 0 ist und keine existierende Bewertung, einfach schließen
    if (data.bewertung === 0) {
      setSelectedCell(null);
      return;
    }
    
    // Wenn bereits eine Bewertung existiert, aktualisiere sie
    if (existingBewertung) {
      updateBewertungMutation.mutate({
        id: existingBewertung.id,
        data: {
          bewertung: data.bewertung,
          kommentar: data.kommentar
        }
      });
      return;
    }
    
    // Sonst erstelle eine neue Bewertung
    createBewertungMutation.mutate({
      student_id: studentId,
      manoever: selectedCell.manoever,
      datum: selectedCell.datum,
      bewertung: data.bewertung,
      kommentar: data.kommentar
    });
  };

  const toggleCategory = (category) => {
    setExpandedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const categories = {
    vorschulung: {
      title: 'VORSCHULUNG',
      manoever: [
        { key: '01_einstellung_sitz', label: '01 - Einstellung Sitz / Spiegel / Kopflehne / Lenkrad' },
        { key: '02_lenkradbedienung', label: '02 - Lenkradbedienung' },
        { key: '03_rechtsanhalten_tasten', label: '03 - Rechtsanhalten Tasten' },
        { key: '04_schalten', label: '04 - Schalten 1-2-1 / Schalten aller Gänge' },
        { key: '05_zielbremsen', label: '05 - Zielbremsen' },
        { key: '06_anfahren_anhalten_ebene', label: '06 - Anfahren und Anhalten in der Ebene' },
        { key: '07_fahrzeug_starten_sichern', label: '07 - Fahrzeug starten / Sichern des Fahrzeuges in der Ebene' }
      ]
    },
    grundschulung: {
      title: 'GRUNDSCHULUNG',
      manoever: [
        { key: '08_1_blickfuehrung', label: '08.1 - Blickführung / Blicktechnik' },
        { key: '08_2_voraussicht', label: '08.2 Voraussicht' },
        { key: '09_fahrbahnbenuetzung', label: '09 - Fahrbahnbenützung' },
        { key: '10_geschwindigkeit_20_30_50', label: '10 - Geschwindigkeitsgestaltung 20/30/50' },
        { key: '11_geschwindigkeit_60_80', label: '11 - Geschwindigkeitsgestaltung 60/80' },
        { key: '12_anfahren_anhalten_berg', label: '12 - Anfahren und Anhalten am Berg' },
        { key: '13_blicksystematik', label: '13 - Blicksystematik (1-2-3)' },
        { key: '14_einfuegen_verkehr', label: '14 - Einfügen im Verkehr' },
        { key: '15_einspuren_radstreifen', label: '15 - Einspuren mit/ohne Radstreifen' },
        { key: '16_einspuren_einspurstrecken', label: '16 - Einspuren auf Einspurstrecken' },
        { key: '17_einspuren_tram_busspur', label: '17 - Einspuren und Wartemöglichkeiten auf Tram-/Busspur' },
        { key: '18_kreisverkehrsplatz', label: '18 - Kreisverkehrsplatz' },
        { key: '19_lichtsignale', label: '19 - Verhalten bei Lichtsignalen' },
        { key: '20_kurvenfahren', label: '20 - Kurvenfahren' }
      ]
    },
    hauptschulung: {
      title: 'HAUPTSCHULUNG',
      manoever: [
        { key: '21_vortritt', label: '21 - Vortritt' },
        { key: '22_steigungen_gefaelle', label: '22 - Verkehren in Steigungen und Gefälle' },
        { key: '23_verkehrspartner', label: '23 - Verkehrspartner / 3-A-Training' },
        { key: '24_fahrspurwechsel', label: '24 - Fahrspurwechsel' },
        { key: '25_ueberholen_vorbeifahren', label: '25 - Überholen und Vorbeifahren' },
        { key: '26_oev_bahnuebergaenge', label: '26 - Verhalten gegenüber ÖV und Bahnübergänge' },
        { key: '27_lueckenbenutzung', label: '27 - Lückenbenutzung' }
      ]
    },
    perfektionsschulung: {
      title: 'PERFEKTIONSSCHULUNG',
      manoever: [
        { key: '28_wegweiser_navigation', label: '28 - Fahren nach Wegweiser / Zielfahren / Navigation' },
        { key: '29_autobahn_autostrassen', label: '29 - Fahren auf Autobahnen und Autostrassen' },
        { key: '30_nacht_schlechte_sicht', label: '30 - Fahren bei Nacht und schlechter Sicht / Witterung' },
        { key: '31_schwierige_situationen', label: '31 - Schwierige Verkehrspartner/-situationen' }
      ]
    },
    'fahrmanöver': {
      title: 'FAHRMANÖVER',
      manoever: [
        { key: '32_sichern_steigung_gefaelle', label: '32 - Sichern des Fahrzeuges in Steigung und Gefälle' },
        { key: '33_rueckwaertsfahren', label: '33 - Rückwärtsfahren' },
        { key: '34_wenden', label: '34 - Wenden' },
        { key: '35_parkieren_vorwaerts_rechtwinklig', label: '35 - Parkieren vorwärts rechtwinklig' },
        { key: '36_parkieren_rueckwaerts_rechtwinklig', label: '36 - Parkieren rückwärts rechtwinklig' },
        { key: '37_parkieren_seitwaerts', label: '37 - Parkieren seitwärts' },
        { key: '38_parkieren_allgemein', label: '38 - Parkieren allgemein' },
        { key: '39_notbremsung', label: '39 - Notbremsung' }
      ]
    }
  };

  const pruefungStatusColors = {
    'nicht_angetreten': 'bg-slate-100 text-slate-600 border-slate-300',
    'bestanden': 'bg-green-100 text-green-700 border-green-300',
    'nicht_bestanden': 'bg-red-100 text-red-700 border-red-300'
  };

  const pruefungStatusLabels = {
    'nicht_angetreten': 'Nicht angetreten',
    'bestanden': 'Bestanden ✓',
    'nicht_bestanden': 'Nicht bestanden ✗'
  };

  return (
    <div className="space-y-4">
      {/* Schüler-Info Header */}
      {student && (
        <div className="bg-white rounded-xl p-4 border border-slate-200 mb-4">
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div className="flex-1 space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-slate-500">Vorname</span>
                  <p className="font-semibold text-slate-900">{student.vorname}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Nachname</span>
                  <p className="font-semibold text-slate-900">{student.nachname}</p>
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-500">Geburtsdatum</span>
                <p className="font-semibold text-slate-900">
                  {student.geburtsdatum ? format(new Date(student.geburtsdatum), 'dd.MM.yyyy', { locale: de }) : '-'}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Halter-Nr.</span>
                <p className="font-semibold text-slate-900">{student.halter_nr || '-'}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Adresse</span>
                <p className="font-semibold text-slate-900">
                  {[student.adresse, student.plz, student.ort].filter(Boolean).join(', ') || '-'}
                </p>
              </div>
            </div>
            <Button 
              onClick={() => setShowExport(true)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <FileDown className="w-4 h-4 mr-2" />
              Exportieren
            </Button>
          </div>
        </div>
      )}

      <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-4">
        <h3 className="font-semibold text-blue-900 mb-2">Bewertungsskala</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm mb-3">
          <div><span className="font-medium">0:</span> Nicht begonnen</div>
          <div><span className="font-medium">1:</span> Erklärt</div>
          <div><span className="font-medium">2:</span> Geübt</div>
          <div><span className="font-medium">3:</span> Teilweise selbständig</div>
          <div><span className="font-medium">4:</span> Mehrheitlich selbständig</div>
          <div><span className="font-medium">5:</span> Prüfungsreif</div>
        </div>
        <p className="text-sm text-blue-900">
          Klicken Sie auf ein Feld, um eine Bewertung für das entsprechende Datum einzutragen.
          Klicken Sie auf das <Paperclip className="w-4 h-4 inline text-blue-600" />-Symbol für Erklärungen.
        </p>
      </div>

      {/* Prüfungsstatus Zeile */}
      {student && (
        <div className={`rounded-xl p-4 border-2 ${pruefungStatusColors[student.pruefung_status || 'nicht_angetreten']}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-lg">Praktische Prüfung:</span>
              <span className="font-bold text-xl">
                {pruefungStatusLabels[student.pruefung_status || 'nicht_angetreten']}
              </span>
            </div>
            {student.pruefung_kommentar && (
              <div className="text-sm opacity-80">
                Kommentar: {student.pruefung_kommentar}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Wochen-Navigation */}
        <div className="flex items-center justify-between p-3 bg-slate-100 border-b border-slate-200">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setWeekOffset(prev => prev - 1)}
            className="gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            Früher
          </Button>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Calendar className="w-4 h-4" />
            {format(new Date(dates[0]), 'dd.MM.yyyy')} - {format(new Date(dates[dates.length - 1]), 'dd.MM.yyyy')}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setWeekOffset(prev => prev + 1)}
            disabled={weekOffset >= 0}
            className="gap-1"
          >
            Später
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="overflow-x-auto">
          {/* Header mit Daten */}
          <div className="flex border-b-2 border-slate-300 bg-slate-50 sticky top-0 z-10">
            <div className="w-80 flex-shrink-0 p-3 border-r border-slate-300 font-semibold text-slate-700">
              Thema
            </div>
            {dates.map((date) => {
              const isToday = date === format(new Date(), 'yyyy-MM-dd');
              return (
                <div key={date} className={`w-24 flex-shrink-0 p-2 text-center border-r border-slate-200 ${isToday ? 'bg-blue-100' : ''}`}>
                  <div className="text-xs text-slate-500 font-medium">
                    {format(new Date(date), 'EEE', { locale: de })}
                  </div>
                  <div className={`text-sm font-bold ${isToday ? 'text-blue-700' : 'text-slate-900'}`}>
                    {format(new Date(date), 'dd.MM')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Kategorien und Themen */}
          {Object.entries(categories).map(([categoryKey, category]) => (
            <div key={categoryKey}>
              {/* Kategorie Header */}
              <button
                onClick={() => toggleCategory(categoryKey)}
                className="w-full flex items-center justify-between p-3 bg-gradient-to-r from-slate-700 to-slate-600 text-white border-b border-slate-300 hover:from-slate-800 hover:to-slate-700 transition-colors"
              >
                <span className="font-bold uppercase text-sm">
                  {category.title}
                </span>
                {expandedCategories.includes(categoryKey) ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>

              {/* Themen Zeilen */}
              {expandedCategories.includes(categoryKey) && (
                <div>
                  {category.manoever.map((manoever, index) => (
                    <div
                      key={manoever.key}
                      className={`flex border-b border-slate-200 ${
                        index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                      }`}
                    >
                      <div className="w-80 flex-shrink-0 p-3 border-r border-slate-200 text-sm text-slate-700 flex items-center justify-between group">
                        <span>{manoever.label}</span>
                        <button
                          onClick={() => handleLerninhaltClick(manoever.key, manoever.label)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-blue-100 rounded"
                        >
                          <Paperclip className="w-4 h-4 text-blue-600" />
                        </button>
                      </div>
                      {dates.map((date) => {
                        const bewertung = getBewertungForCell(manoever.key, date);
                        const hasKommentar = bewertung?.kommentar?.trim();
                        return (
                          <button
                            key={date}
                            onClick={() => handleCellClick(manoever.key, date)}
                            className={`w-24 flex-shrink-0 p-2 border-r border-slate-200 text-center hover:bg-blue-50 transition-colors relative ${
                              bewertung ? bewertungsColors[bewertung.bewertung] : ''
                            }`}
                          >
                            {bewertung && (
                              <div className="font-bold text-lg">
                                {bewertung.bewertung}
                              </div>
                            )}
                            {hasKommentar && (
                              <MessageSquare className="w-3 h-3 absolute top-1 right-1 text-blue-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {selectedCell && (
        <ManoeverBewertungDialog
          manoever={selectedCell.manoever}
          datum={format(new Date(selectedCell.datum), 'dd.MM.yyyy')}
          existingBewertung={getBewertungForCell(selectedCell.manoever, selectedCell.datum)}
          onClose={() => setSelectedCell(null)}
          onSave={handleSaveBewertung}
        />
      )}

      {selectedLerninhalt && (
        <ManoeverLerninhaltDialog
          title={selectedLerninhalt.title}
          lerninhalt={selectedLerninhalt.data}
          onClose={() => setSelectedLerninhalt(null)}
        />
      )}

      {showExport && (
        <AusbildungskarteExport
          student={student}
          bewertungen={bewertungen}
          onClose={() => setShowExport(false)}
        />
      )}
    </div>
  );
}