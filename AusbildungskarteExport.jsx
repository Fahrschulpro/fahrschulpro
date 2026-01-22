import React, { useState } from 'react';
import { X, Download, Printer, MessageCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { base44 } from '@/api/base44Client';

export default function AusbildungskarteExport({ student, bewertungen, onClose, students, allBewertungen }) {
  const [loading, setLoading] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState(student ? [student.id] : []);
  const [showStudentSelect, setShowStudentSelect] = useState(!student);

  const categories = {
    vorschulung: {
      title: 'VORSCHULUNG',
      manoever: [
        { key: '01_einstellung_sitz', label: '01 - Einstellung Sitz / Spiegel / Kopflehne / Lenkrad' },
        { key: '02_lenkradbedienung', label: '02 - Lenkradbedienung' },
        { key: '03_rechtsanhalten_tasten', label: '03 - Rechtsanhalten Tasten' },
        { key: '04_schalten', label: '04 - Schalten 1-2-1 / Schalten aller Gaenge' },
        { key: '05_zielbremsen', label: '05 - Zielbremsen' },
        { key: '06_anfahren_anhalten_ebene', label: '06 - Anfahren und Anhalten in der Ebene' },
        { key: '07_fahrzeug_starten_sichern', label: '07 - Fahrzeug starten / Sichern des Fahrzeuges in der Ebene' }
      ]
    },
    grundschulung: {
      title: 'GRUNDSCHULUNG',
      manoever: [
        { key: '08_1_blickfuehrung', label: '08.1 - Blickfuehrung / Blicktechnik' },
        { key: '08_2_voraussicht', label: '08.2 Voraussicht' },
        { key: '09_fahrbahnbenuetzung', label: '09 - Fahrbahnbenuetzung' },
        { key: '10_geschwindigkeit_20_30_50', label: '10 - Geschwindigkeitsgestaltung 20/30/50' },
        { key: '11_geschwindigkeit_60_80', label: '11 - Geschwindigkeitsgestaltung 60/80' },
        { key: '12_anfahren_anhalten_berg', label: '12 - Anfahren und Anhalten am Berg' },
        { key: '13_blicksystematik', label: '13 - Blicksystematik (1-2-3)' },
        { key: '14_einfuegen_verkehr', label: '14 - Einfuegen im Verkehr' },
        { key: '15_einspuren_radstreifen', label: '15 - Einspuren mit/ohne Radstreifen' },
        { key: '16_einspuren_einspurstrecken', label: '16 - Einspuren auf Einspurstrecken' },
        { key: '17_einspuren_tram_busspur', label: '17 - Einspuren und Wartemoeglichkeiten auf Tram-/Busspur' },
        { key: '18_kreisverkehrsplatz', label: '18 - Kreisverkehrsplatz' },
        { key: '19_lichtsignale', label: '19 - Verhalten bei Lichtsignalen' },
        { key: '20_kurvenfahren', label: '20 - Kurvenfahren' }
      ]
    },
    hauptschulung: {
      title: 'HAUPTSCHULUNG',
      manoever: [
        { key: '21_vortritt', label: '21 - Vortritt' },
        { key: '22_steigungen_gefaelle', label: '22 - Verkehren in Steigungen und Gefaelle' },
        { key: '23_verkehrspartner', label: '23 - Verkehrspartner / 3-A-Training' },
        { key: '24_fahrspurwechsel', label: '24 - Fahrspurwechsel' },
        { key: '25_ueberholen_vorbeifahren', label: '25 - Ueberholen und Vorbeifahren' },
        { key: '26_oev_bahnuebergaenge', label: '26 - Verhalten gegenueber OeV und Bahnuebergaenge' },
        { key: '27_lueckenbenutzung', label: '27 - Lueckenbenutzung' }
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
    fahrmanoever: {
      title: 'FAHRMANOEVER',
      manoever: [
        { key: '32_sichern_steigung_gefaelle', label: '32 - Sichern des Fahrzeuges in Steigung und Gefaelle' },
        { key: '33_rueckwaertsfahren', label: '33 - Rueckwaertsfahren' },
        { key: '34_wenden', label: '34 - Wenden' },
        { key: '35_parkieren_vorwaerts_rechtwinklig', label: '35 - Parkieren vorwaerts rechtwinklig' },
        { key: '36_parkieren_rueckwaerts_rechtwinklig', label: '36 - Parkieren rueckwaerts rechtwinklig' },
        { key: '37_parkieren_seitwaerts', label: '37 - Parkieren seitwaerts' },
        { key: '38_parkieren_allgemein', label: '38 - Parkieren allgemein' },
        { key: '39_notbremsung', label: '39 - Notbremsung' }
      ]
    }
  };

  const getLatestBewertung = (manoeverKey) => {
    const found = bewertungen
      .filter(b => b.manoever === manoeverKey)
      .sort((a, b) => new Date(b.datum) - new Date(a.datum));
    return found[0]?.bewertung || '-';
  };

  const generateHtml = () => {
    const heute = format(new Date(), 'dd.MM.yyyy', { locale: de });
    const geburtsdatum = student.geburtsdatum 
      ? format(new Date(student.geburtsdatum), 'dd.MM.yyyy', { locale: de }) 
      : '-';
    const adresse = [student.adresse, student.plz, student.ort].filter(Boolean).join(', ') || '-';

    let tableRows = '';
    Object.values(categories).forEach(cat => {
      tableRows += `<tr style="background:#1e293b;color:white;"><td colspan="2" style="padding:8px;font-weight:bold;">${cat.title}</td></tr>`;
      cat.manoever.forEach(m => {
        const bew = getLatestBewertung(m.key);
        const bewColor = bew === 5 ? '#22c55e' : bew === 4 ? '#84cc16' : bew === 3 ? '#eab308' : bew === 2 ? '#f97316' : bew === 1 ? '#ef4444' : '#94a3b8';
        tableRows += `<tr style="border-bottom:1px solid #e2e8f0;">
          <td style="padding:6px 8px;">${m.label}</td>
          <td style="padding:6px 8px;text-align:center;font-weight:bold;color:${bewColor};">${bew}</td>
        </tr>`;
      });
    });

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Ausbildungskarte - ${student.vorname} ${student.nachname}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
    h1 { color: #1e40af; margin-bottom: 5px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 8px; }
    .info-item { display: flex; flex-direction: column; }
    .info-label { font-size: 12px; color: #64748b; }
    .info-value { font-weight: 600; color: #1e293b; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    .legende { margin-top: 20px; padding: 10px; background: #f1f5f9; border-radius: 6px; font-size: 12px; }
    .footer { margin-top: 30px; text-align: center; color: #64748b; font-size: 12px; }
  </style>
</head>
<body>
  <h1>Ausbildungskarte</h1>
  <p style="color:#64748b;">Stand: ${heute}</p>
  
  <div class="info-grid">
    <div class="info-item">
      <span class="info-label">Vorname</span>
      <span class="info-value">${student.vorname}</span>
    </div>
    <div class="info-item">
      <span class="info-label">Nachname</span>
      <span class="info-value">${student.nachname}</span>
    </div>
    <div class="info-item">
      <span class="info-label">Geburtsdatum</span>
      <span class="info-value">${geburtsdatum}</span>
    </div>
    <div class="info-item">
      <span class="info-label">Halter-Nr.</span>
      <span class="info-value">${student.halter_nr || '-'}</span>
    </div>
    <div class="info-item" style="grid-column: span 2;">
      <span class="info-label">Adresse</span>
      <span class="info-value">${adresse}</span>
    </div>
  </div>

  <table>
    <thead>
      <tr style="background:#f1f5f9;">
        <th style="text-align:left;padding:8px;">Thema</th>
        <th style="width:60px;padding:8px;">Stand</th>
      </tr>
    </thead>
    <tbody>
      ${tableRows}
    </tbody>
  </table>

  <div class="legende">
    <strong>Bewertungsskala:</strong> 0 = Nicht begonnen | 1 = Erklärt | 2 = Geübt | 3 = Teilweise selbständig | 4 = Mehrheitlich selbständig | 5 = Prüfungsreif
  </div>

  <div class="footer">
    Erstellt am ${heute}
  </div>
</body>
</html>`;
  };

  const getStudentBewertungen = (studentId) => {
    if (student && studentId === student.id) {
      return bewertungen;
    }
    return allBewertungen?.filter(b => b.student_id === studentId) || [];
  };

  const hasAnyBewertungen = (studentId) => {
    const studentBewertungen = getStudentBewertungen(studentId);
    return studentBewertungen.length > 0;
  };

  const handleDownload = async () => {
    setLoading(true);
    try {
      const studentsToExport = students 
        ? students.filter(s => selectedStudents.includes(s.id))
        : [student];

      for (const exportStudent of studentsToExport) {
        const studentBewertungen = getStudentBewertungen(exportStudent.id);
        
        // Erstelle eine Liste aller einzigartigen Bewertungstage, chronologisch sortiert
        const uniqueDates = [...new Set(studentBewertungen.map(b => b.datum))]
          .sort((a, b) => new Date(a) - new Date(b));
        
        // Erstelle ein Mapping von Datum zu Lektionsnummer
        const dateToLektionMap = {};
        uniqueDates.forEach((date, index) => {
          dateToLektionMap[date] = index;
        });
        
        // Erstelle Arrays pro Manöver mit korrekten Lektionsnummern
        const bewertungsData = {};
        Object.values(categories).forEach(cat => {
          cat.manoever.forEach(m => {
            bewertungsData[m.key] = studentBewertungen
              .filter(b => b.manoever === m.key)
              .map(b => ({
                lektion: dateToLektionMap[b.datum] + 1, // +1 weil Lektionen bei 1 starten
                bewertung: b.bewertung
              }));
          });
        });

        const response = await base44.functions.invoke('generateAusbildungskartePdf', {
          student: {
            vorname: exportStudent.vorname,
            nachname: exportStudent.nachname,
            geburtsdatum: exportStudent.geburtsdatum,
            halter_nr: exportStudent.halter_nr,
            adresse: exportStudent.adresse,
            plz: exportStudent.plz,
            ort: exportStudent.ort
          },
          bewertungen: bewertungsData
        });

        // PDF herunterladen
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Ausbildungskarte_${exportStudent.vorname}_${exportStudent.nachname}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        
        // Kleine Verzögerung zwischen Downloads
        if (studentsToExport.length > 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      toast.success(studentsToExport.length === 1 ? 'PDF heruntergeladen' : `${studentsToExport.length} PDFs heruntergeladen`);
    } catch (error) {
      console.error('PDF Fehler:', error);
      toast.error('Fehler beim Erstellen des PDFs');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = async () => {
    if (!student) return;
    setLoading(true);
    try {
      const studentBewertungen = getStudentBewertungen(student.id);
      
      // Erstelle eine Liste aller einzigartigen Bewertungstage, chronologisch sortiert
      const uniqueDates = [...new Set(studentBewertungen.map(b => b.datum))]
        .sort((a, b) => new Date(a) - new Date(b));
      
      // Erstelle ein Mapping von Datum zu Lektionsnummer
      const dateToLektionMap = {};
      uniqueDates.forEach((date, index) => {
        dateToLektionMap[date] = index;
      });
      
      // Erstelle Arrays pro Manöver mit korrekten Lektionsnummern
      const bewertungsData = {};
      Object.values(categories).forEach(cat => {
        cat.manoever.forEach(m => {
          bewertungsData[m.key] = studentBewertungen
            .filter(b => b.manoever === m.key)
            .map(b => ({
              lektion: dateToLektionMap[b.datum] + 1, // +1 weil Lektionen bei 1 starten
              bewertung: b.bewertung
            }));
        });
      });

      const response = await base44.functions.invoke('generateAusbildungskartePdf', {
        student: {
          vorname: student.vorname,
          nachname: student.nachname,
          geburtsdatum: student.geburtsdatum,
          halter_nr: student.halter_nr,
          adresse: student.adresse,
          plz: student.plz,
          ort: student.ort
        },
        bewertungen: bewertungsData
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const printWindow = window.open(url, '_blank');
      printWindow.onload = () => {
        printWindow.print();
      };
    } catch (error) {
      console.error('PDF Fehler:', error);
      toast.error('Fehler beim Erstellen des PDFs');
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsApp = () => {
    const heute = format(new Date(), 'dd.MM.yyyy', { locale: de });
    let text = `*Ausbildungskarte - ${student.vorname} ${student.nachname}*\n`;
    text += `Stand: ${heute}\n\n`;
    text += `Geburtsdatum: ${student.geburtsdatum ? format(new Date(student.geburtsdatum), 'dd.MM.yyyy', { locale: de }) : '-'}\n`;
    text += `Halter-Nr.: ${student.halter_nr || '-'}\n\n`;
    
    Object.values(categories).forEach(cat => {
      text += `\n*${cat.title}*\n`;
      cat.manoever.forEach(m => {
        const bew = getLatestBewertung(m.key);
        text += `${m.label}: ${bew}\n`;
      });
    });
    
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const toggleStudent = (studentId) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const toggleAll = () => {
    if (!students) return;
    const studentsWithBewertungen = students.filter(s => hasAnyBewertungen(s.id));
    if (selectedStudents.length === studentsWithBewertungen.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(studentsWithBewertungen.map(s => s.id));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Ausbildungskarte exportieren</h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {students && (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-slate-900">Schüler auswählen</h4>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={toggleAll}
                  >
                    {selectedStudents.length === students.filter(s => hasAnyBewertungen(s.id)).length ? 'Keine auswählen' : 'Alle auswählen'}
                  </Button>
                </div>
                <p className="text-sm text-slate-500">
                  {selectedStudents.length} ausgewählt • Nur Schüler mit Bewertungen werden angezeigt
                </p>
              </div>

              <div className="border border-slate-200 rounded-lg max-h-64 overflow-y-auto">
                {students.filter(s => hasAnyBewertungen(s.id)).map(s => (
                  <label
                    key={s.id}
                    className="flex items-center gap-3 p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0"
                  >
                    <input
                      type="checkbox"
                      checked={selectedStudents.includes(s.id)}
                      onChange={() => toggleStudent(s.id)}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="text-sm text-slate-900">
                      {s.vorname} {s.nachname}
                    </span>
                  </label>
                ))}
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              onClick={handleDownload} 
              disabled={loading || selectedStudents.length === 0} 
              className="flex flex-col items-center gap-2 h-auto py-4"
            >
              {loading ? <Loader2 className="w-6 h-6 text-blue-600 animate-spin" /> : <Download className="w-6 h-6 text-blue-600" />}
              <span>PDF Download</span>
            </Button>
            <Button 
              variant="outline" 
              onClick={handlePrint} 
              disabled={loading || selectedStudents.length !== 1} 
              className="flex flex-col items-center gap-2 h-auto py-4"
            >
              {loading ? <Loader2 className="w-6 h-6 text-purple-600 animate-spin" /> : <Printer className="w-6 h-6 text-purple-600" />}
              <span>PDF Drucken</span>
            </Button>
          </div>

          {!student && (
            <Button 
              variant="outline" 
              onClick={handleWhatsApp}
              disabled={selectedStudents.length !== 1}
              className="w-full text-green-600 border-green-300 hover:bg-green-50"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Per WhatsApp teilen
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}