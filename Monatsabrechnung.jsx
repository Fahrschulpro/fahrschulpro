import React, { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { de } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer, Mail, FileText, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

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

export default function Monatsabrechnung() {
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [sendingEmail, setSendingEmail] = useState(false);
  const [fahrschuleName, setFahrschuleName] = useState('');
  const [lehrerName, setLehrerName] = useState('');
  const printRef = useRef();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: students = [], isLoading: studentsLoading } = useQuery({
    queryKey: ['students', user?.email],
    queryFn: async () => {
      return await base44.entities.Student.filter({ created_by: user.email, archiviert: false });
    },
    enabled: !!user?.email
  });

  const { data: lessons = [], isLoading: lessonsLoading } = useQuery({
    queryKey: ['lessons', user?.email],
    queryFn: async () => {
      return await base44.entities.Fahrstunde.filter({ created_by: user.email });
    },
    enabled: !!user?.email
  });

  const { data: rechnungen = [], isLoading: rechnungenLoading } = useQuery({
    queryKey: ['rechnungen', user?.email],
    queryFn: async () => {
      return await base44.entities.Rechnung.filter({ created_by: user.email });
    },
    enabled: !!user?.email
  });

  if (studentsLoading || lessonsLoading || rechnungenLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Lade Abrechnungsdaten...</p>
        </div>
      </div>
    );
  }

  const monthStart = startOfMonth(selectedMonth);
  const monthEnd = endOfMonth(selectedMonth);

  // Erstelle eine Zeile pro Abo-Kauf mit korrekter Lektionenzuordnung
  const getAboRows = () => {
    const now = new Date();
    const rows = [];

    students.forEach(student => {
      // Hole ALLE Rechnungen des Schülers (bezahlt und offen) (chronologisch)
      const alleRechnungen = rechnungen
        .filter(r => r.student_id === student.id && (r.status === 'bezahlt' || r.status === 'offen'))
        .sort((a, b) => new Date(a.datum) - new Date(b.datum));

      // Hole ALLE gefahrenen Lektionen des Schülers (chronologisch)
      const alleLessons = lessons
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
        .sort((a, b) => {
          const dateA = new Date(a.datum + ' ' + a.uhrzeit);
          const dateB = new Date(b.datum + ' ' + b.uhrzeit);
          return dateA - dateB;
        });

      // Berechne Gesamtlektionen gefahren
      const gesamtLektionen = alleLessons.reduce((sum, lesson) => {
        return sum + Math.ceil(lesson.dauer / 45);
      }, 0);

      // Verteile die gefahrenen Lektionen auf die Abos
      let verbrauchteLektionen = 0;
      
      if (alleRechnungen.length > 0) {
        alleRechnungen.forEach(rechnung => {
          const gekaufteLektionen = aboLektionen[rechnung.abo_typ] || 0;
          
          // Wie viele Lektionen gehören zu diesem Abo?
          const verfuegbareFuerDiesesAbo = gekaufteLektionen;
          const gefahreneFuerDiesesAbo = Math.min(
            verfuegbareFuerDiesesAbo,
            Math.max(0, gesamtLektionen - verbrauchteLektionen)
          );
          const offeneFuerDiesesAbo = verfuegbareFuerDiesesAbo - gefahreneFuerDiesesAbo;
          
          verbrauchteLektionen += gefahreneFuerDiesesAbo;

          // Zeige alle Abos an
          rows.push({
            studentName: `${student.vorname} ${student.nachname}`,
            aboTyp: rechnung.abo_typ,
            aboDatum: rechnung.datum,
            betrag: rechnung.status === 'bezahlt' ? rechnung.betrag : 0,
            gefahreneLektionen: gefahreneFuerDiesesAbo,
            gekaufteLektionen: verfuegbareFuerDiesesAbo,
            offeneLektionen: offeneFuerDiesesAbo
          });
        });
      } else {
        // Schüler ohne Abo trotzdem anzeigen
        rows.push({
          studentName: `${student.vorname} ${student.nachname}`,
          aboTyp: '-',
          aboDatum: '-',
          betrag: 0,
          gefahreneLektionen: gesamtLektionen,
          gekaufteLektionen: 0,
          offeneLektionen: 0
        });
      }
    });

    return rows;
  };

  const studentsWithData = getAboRows();

  const totalGefahreneLektionen = studentsWithData.reduce((sum, row) => sum + row.gefahreneLektionen, 0);
  const totalBezahlt = studentsWithData.reduce((sum, row) => sum + row.betrag, 0);
  const totalGekaufteLektionen = studentsWithData.reduce((sum, row) => sum + row.gekaufteLektionen, 0);

  const handlePrint = () => {
    const printContent = printRef.current;
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>Monatsabrechnung</title>');
    printWindow.document.write('<style>');
    printWindow.document.write(`
      body { font-family: Arial, sans-serif; padding: 20px; }
      table { width: 100%; border-collapse: collapse; margin-top: 20px; }
      th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
      th { background-color: #f3f4f6; font-weight: bold; }
      .header { text-align: center; margin-bottom: 30px; }
      .header h1 { font-size: 24px; margin-bottom: 5px; }
      .header p { color: #666; }
      .total-row { background-color: #e5e7eb; font-weight: bold; }
      .footer { margin-top: 30px; text-align: right; font-size: 14px; color: #666; }
    `);
    printWindow.document.write('</style></head><body>');
    printWindow.document.write(printContent.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
    };

    const handleDownloadPDF = async () => {
      const element = printRef.current;
      const canvas = await html2canvas(element, {
        scale: 1,
        useCORS: true,
        logging: false
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.7);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
      pdf.save(`Monatsabrechnung_${format(selectedMonth, 'MMMM_yyyy', { locale: de })}.pdf`);
    };

  const handleSendEmail = async () => {
    setSendingEmail(true);
    try {
      const user = await base44.auth.me();
      const monthName = format(selectedMonth, 'MMMM yyyy', { locale: de });
      
      let tableRows = studentsWithData.map(row => {
        return `<tr>
          <td>${row.studentName}</td>
          <td>${aboLabels[row.aboTyp] || row.aboTyp} (${format(new Date(row.aboDatum), 'dd.MM.', { locale: de })})</td>
          <td>CHF ${row.betrag.toFixed(2)}</td>
          <td>${row.gefahreneLektionen}</td>
          <td>${row.offeneLektionen}</td>
        </tr>`;
      }).join('');

      const emailBody = `
        <h1>Monatsabrechnung - ${monthName}</h1>
        <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse; width: 100%;">
          <thead>
            <tr style="background-color: #f3f4f6;">
              <th>Name</th>
              <th>Abo-Typ</th>
              <th>Bezahlt</th>
              <th>Gefahrene Lektionen</th>
              <th>Offene Lektionen</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
            <tr style="background-color: #e5e7eb; font-weight: bold;">
              <td colspan="2">TOTAL</td>
              <td>CHF ${totalBezahlt.toFixed(2)}</td>
              <td>${totalGefahreneLektionen}</td>
              <td>-</td>
            </tr>
          </tbody>
        </table>
        <p style="margin-top: 20px; color: #666;">Erstellt am ${format(new Date(), 'dd.MM.yyyy HH:mm', { locale: de })}</p>
      `;

      await base44.integrations.Core.SendEmail({
        to: user.email,
        subject: `Monatsabrechnung - ${monthName}`,
        body: emailBody
      });

      alert('E-Mail wurde erfolgreich gesendet!');
    } catch (error) {
      alert('Fehler beim Senden der E-Mail: ' + error.message);
    } finally {
      setSendingEmail(false);
    }
  };

  const changeMonth = (direction) => {
    const newDate = new Date(selectedMonth);
    newDate.setMonth(newDate.getMonth() + direction);
    setSelectedMonth(newDate);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Monatsabrechnung</h1>
          <p className="text-slate-500">Übersicht aller Fahrstunden und Zahlungen</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => changeMonth(-1)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="px-4 py-2 bg-white border rounded-lg font-medium min-w-[150px] text-center">
            {format(selectedMonth, 'MMMM yyyy', { locale: de })}
          </div>
          <Button variant="outline" onClick={() => changeMonth(1)}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 items-end">
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700">Fahrschule</label>
          <input
            type="text"
            placeholder="Name der Fahrschule"
            value={fahrschuleName}
            onChange={(e) => setFahrschuleName(e.target.value)}
            className="px-3 py-2 border rounded-lg text-sm w-48"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700">Fahrlehrer</label>
          <input
            type="text"
            placeholder="Ihr Name"
            value={lehrerName}
            onChange={(e) => setLehrerName(e.target.value)}
            className="px-3 py-2 border rounded-lg text-sm w-48"
          />
        </div>
        <Button onClick={handlePrint} variant="outline">
          <Printer className="w-4 h-4 mr-2" />
          Drucken
        </Button>
        <Button onClick={handleDownloadPDF} variant="outline">
          <Download className="w-4 h-4 mr-2" />
          PDF Download
        </Button>
        <Button onClick={handleSendEmail} disabled={sendingEmail}>
          <Mail className="w-4 h-4 mr-2" />
          {sendingEmail ? 'Senden...' : 'Per E-Mail senden'}
        </Button>
      </div>

      <div ref={printRef} className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          {fahrschuleName && (
            <p className="text-center text-blue-100 text-sm mb-1">{fahrschuleName}</p>
          )}
          <h2 className="text-2xl font-bold text-center">Monatsabrechnung</h2>
          <p className="text-center text-blue-100 mt-1">
            {format(selectedMonth, 'MMMM yyyy', { locale: de })}
          </p>
          {lehrerName && (
            <p className="text-center text-blue-100 text-sm mt-2">Fahrlehrer: {lehrerName}</p>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left p-4 font-semibold text-slate-700">Name</th>
                <th className="text-left p-4 font-semibold text-slate-700">Abo-Typ</th>
                <th className="text-right p-4 font-semibold text-slate-700">Bezahlt (CHF)</th>
                <th className="text-center p-4 font-semibold text-slate-700">Gefahrene Lektionen</th>
                <th className="text-center p-4 font-semibold text-slate-700">Offene Lektionen</th>
              </tr>
            </thead>
            <tbody>
              {studentsWithData.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500">
                    Keine Daten für diesen Monat vorhanden
                  </td>
                </tr>
              ) : (
                <>
                  {studentsWithData.map((row, index) => (
                    <tr 
                      key={index} 
                      className={`border-b border-slate-100 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}
                    >
                      <td className="p-4 font-medium text-slate-900">
                        {row.studentName}
                      </td>
                      <td className="p-4 text-slate-600">
                        <div className="text-sm">
                          <span className="font-medium text-blue-600">
                            {aboLabels[row.aboTyp] || row.aboTyp}
                          </span>
                          {row.aboDatum !== '-' && (
                            <span className="text-slate-400 ml-1">
                              ({format(new Date(row.aboDatum), 'dd.MM.', { locale: de })})
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-right text-slate-900">
                        <span className="text-green-600 font-medium">
                          CHF {row.betrag.toFixed(2)}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold">
                          {row.gefahreneLektionen}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center justify-center w-10 h-10 rounded-full font-bold ${
                          row.offeneLektionen === 0 
                            ? 'bg-red-100 text-red-700' 
                            : 'bg-green-100 text-green-700'
                        }`}>
                          {row.offeneLektionen}
                        </span>
                      </td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
            <tfoot>
              <tr className="bg-gradient-to-r from-slate-700 to-slate-600 text-white">
                <td colSpan="2" className="p-4 font-bold text-lg">
                  TOTAL
                </td>
                <td className="p-4 text-right font-bold text-lg">
                  CHF {totalBezahlt.toFixed(2)}
                </td>
                <td className="p-4 text-center font-bold text-lg">
                  {totalGefahreneLektionen}
                </td>
                <td className="p-4 text-center">-</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="p-4 bg-slate-50 text-right text-sm text-slate-500 border-t border-slate-200">
          Erstellt am {format(new Date(), 'dd.MM.yyyy HH:mm', { locale: de })}
        </div>
      </div>
    </div>
  );
}