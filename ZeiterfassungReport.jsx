import React, { useRef, useMemo, useState } from 'react';
import { format, startOfWeek, endOfWeek, addDays, isSameDay, eachDayOfInterval, startOfMonth, endOfMonth } from 'date-fns';
import { de } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Printer, Mail, Download, X, Target, ChevronLeft, ChevronRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export default function ZeiterfassungReport({ lessons, currentDate, onClose }) {
  const printRef = useRef();
  const [sollProTag, setSollProTag] = useState(9);
  const [sollProWoche, setSollProWoche] = useState(45);
  const [lehrerName, setLehrerName] = useState('');
  const [sending, setSending] = useState(false);
  const [viewMode, setViewMode] = useState('week'); // 'week', 'month' oder 'year'
  const [selectedDate, setSelectedDate] = useState(currentDate);

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const year = selectedDate.getFullYear();
  const yearStart = year === 2025 ? new Date(2025, 11, 1) : new Date(year, 0, 1);
  const yearEnd = new Date(year, 11, 31);
  const yearDays = eachDayOfInterval({ start: yearStart, end: yearEnd });

  const isHoliday = (date) => {
    const day = date.getDate();
    const month = date.getMonth() + 1;
    return (month === 1 && day === 1) || 
           (month === 8 && day === 1) || 
           (month === 12 && day === 25) || 
           (month === 12 && day === 26);
  };

  const stats = useMemo(() => {
    const relevantLessons = lessons.filter(l => l.status !== 'abgesagt');
    
    if (viewMode === 'year') {
      const dailyStats = yearDays.map(day => {
        const dayOfWeek = day.getDay();
        const isWorkday = dayOfWeek >= 1 && dayOfWeek <= 5;
        const isFeiertag = isHoliday(day);
        
        const dayLessons = relevantLessons.filter(l => isSameDay(new Date(l.datum), day));
        const ist = dayLessons.reduce((sum, l) => sum + Math.ceil(l.dauer / 45), 0);
        const soll = (isWorkday && !isFeiertag) ? sollProTag : 0;
        const diff = ist - soll;
        
        return {
          date: day,
          dayName: format(day, 'EEEE', { locale: de }),
          dateFormatted: format(day, 'dd.MM.yyyy'),
          soll,
          ist,
          diff
        };
      });

      const yearIst = dailyStats.reduce((sum, d) => sum + d.ist, 0);
      const yearSoll = dailyStats.reduce((sum, d) => sum + d.soll, 0);
      const yearDiff = yearIst - yearSoll;

      return { dailyStats, weekIst: yearIst, weekDiff: yearDiff, totalSoll: yearSoll };
    }
    
    if (viewMode === 'month') {
      const dailyStats = monthDays.map(day => {
        const dayOfWeek = day.getDay();
        const isWorkday = dayOfWeek >= 1 && dayOfWeek <= 5;
        const isFeiertag = isHoliday(day);
        
        const dayLessons = relevantLessons.filter(l => isSameDay(new Date(l.datum), day));
        const ist = dayLessons.reduce((sum, l) => sum + Math.ceil(l.dauer / 45), 0);
        const soll = (isWorkday && !isFeiertag) ? sollProTag : 0;
        const diff = ist - soll;
        
        return {
          date: day,
          dayName: format(day, 'EEEE', { locale: de }),
          dateFormatted: format(day, 'dd.MM.yyyy'),
          soll,
          ist, // Ist wird IMMER angezeigt, auch Sa/So
          diff
        };
      });

      const monthIst = dailyStats.reduce((sum, d) => sum + d.ist, 0); // Alle Tage (inkl. Sa/So)
      const monthSoll = dailyStats.reduce((sum, d) => sum + d.soll, 0); // Nur Mo-Fr
      const monthDiff = monthIst - monthSoll;

      return { dailyStats, weekIst: monthIst, weekDiff: monthDiff, totalSoll: monthSoll };
    }

    const dailyStats = weekDays.map(day => {
      const dayOfWeek = day.getDay();
      const isWorkday = dayOfWeek >= 1 && dayOfWeek <= 5;
      const isFeiertag = isHoliday(day);
      
      const dayLessons = relevantLessons.filter(l => isSameDay(new Date(l.datum), day));
      const ist = dayLessons.reduce((sum, l) => sum + Math.ceil(l.dauer / 45), 0);
      const soll = (isWorkday && !isFeiertag) ? sollProTag : 0;
      const diff = ist - soll;
      
      return {
        date: day,
        dayName: format(day, 'EEEE', { locale: de }),
        dateFormatted: format(day, 'dd.MM.yyyy'),
        soll,
        ist, // Ist wird IMMER angezeigt, auch Sa/So
        diff
      };
    });

    const weekIst = dailyStats.reduce((sum, d) => sum + d.ist, 0); // Alle Tage (inkl. Sa/So)
    const weekSoll = dailyStats.reduce((sum, d) => sum + d.soll, 0); // Nur Mo-Fr
    const weekDiff = weekIst - weekSoll;

    return { dailyStats, weekIst, weekDiff, totalSoll: weekSoll };
  }, [lessons, selectedDate, sollProTag, sollProWoche, viewMode, weekDays, monthDays, yearDays]);

  const handlePrint = () => {
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>Zeiterfassung</title>');
    printWindow.document.write('<style>');
    printWindow.document.write(`
      body { font-family: Arial, sans-serif; padding: 20px; }
      .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #1e40af; padding-bottom: 15px; }
      .header h1 { color: #1e40af; margin: 0; }
      table { width: 100%; border-collapse: collapse; margin-top: 20px; }
      th, td { border: 1px solid #ddd; padding: 12px; text-align: center; }
      th { background-color: #1e40af; color: white; }
      .positive { color: #16a34a; font-weight: bold; }
      .negative { color: #dc2626; font-weight: bold; }
      .total-row { background-color: #f1f5f9; font-weight: bold; }
      .footer { margin-top: 20px; text-align: right; font-size: 12px; color: #666; }
    `);
    printWindow.document.write('</style></head><body>');
    printWindow.document.write(printRef.current.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  const handleDownloadPDF = async () => {
    const element = printRef.current;
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.8);
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
    const filename = viewMode === 'year'
      ? `Zeiterfassung_${format(selectedDate, 'yyyy')}.pdf`
      : viewMode === 'month' 
      ? `Zeiterfassung_${format(selectedDate, 'MMMM_yyyy', { locale: de })}.pdf`
      : `Zeiterfassung_KW${format(selectedDate, 'w', { locale: de })}_${format(selectedDate, 'yyyy')}.pdf`;
    pdf.save(filename);
  };

  const handleEmail = async () => {
    setSending(true);
    try {
      const user = await base44.auth.me();
      const periodLabel = viewMode === 'year'
        ? format(selectedDate, 'yyyy')
        : viewMode === 'month'
        ? format(selectedDate, 'MMMM yyyy', { locale: de })
        : `${format(weekStart, 'dd.MM.yyyy')} - ${format(weekEnd, 'dd.MM.yyyy')}`;
      
      let tableRows = stats.dailyStats.map(d => `
        <tr>
          <td>${d.dayName}</td>
          <td>${d.dateFormatted}</td>
          <td>${d.soll}</td>
          <td>${d.ist}</td>
          <td style="color: ${d.diff >= 0 ? 'green' : 'red'}; font-weight: bold;">
            ${d.diff >= 0 ? '+' : ''}${d.diff}
          </td>
        </tr>
      `).join('');

      const subject = viewMode === 'year'
        ? `Zeiterfassung - ${format(selectedDate, 'yyyy')}`
        : viewMode === 'month'
        ? `Zeiterfassung - ${format(selectedDate, 'MMMM yyyy', { locale: de })}`
        : `Zeiterfassung - KW ${format(selectedDate, 'w', { locale: de })}`;

      await base44.integrations.Core.SendEmail({
        to: user.email,
        subject,
        body: `
          <h1>Zeiterfassung${lehrerName ? ` - ${lehrerName}` : ''}</h1>
          <p>${viewMode === 'year' ? 'Jahr' : viewMode === 'month' ? 'Monat' : 'Woche'}: ${periodLabel}</p>
          <table border="1" cellpadding="10" style="border-collapse: collapse; width: 100%;">
            <thead>
              <tr style="background: #1e40af; color: white;">
                <th>Tag</th>
                <th>Datum</th>
                <th>Soll</th>
                <th>Ist</th>
                <th>Differenz</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
              <tr style="background: #f1f5f9; font-weight: bold;">
                <td colspan="2">${viewMode === 'year' ? 'JAHR' : viewMode === 'month' ? 'MONAT' : 'WOCHE'} TOTAL</td>
                <td>${stats.totalSoll}</td>
                <td>${stats.weekIst}</td>
                <td style="color: ${stats.weekDiff >= 0 ? 'green' : 'red'};">
                  ${stats.weekDiff >= 0 ? '+' : ''}${stats.weekDiff}
                </td>
              </tr>
            </tbody>
          </table>
        `
      });
      alert('E-Mail wurde gesendet!');
    } catch (error) {
      alert('Fehler: ' + error.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 p-4 z-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Target className="w-6 h-6 text-blue-600" />
              Zeiterfassung
            </h2>
            <div className="flex gap-2">
              <Button onClick={handleDownloadPDF} variant="outline" size="sm">
                <Download className="w-4 h-4 mr-1" />
                PDF
              </Button>
              <Button onClick={handlePrint} variant="outline" size="sm">
                <Printer className="w-4 h-4 mr-1" />
                Drucken
              </Button>
              <Button onClick={handleEmail} disabled={sending} size="sm">
                <Mail className="w-4 h-4 mr-1" />
                {sending ? 'Senden...' : 'E-Mail'}
              </Button>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
          
          <div className="flex items-center justify-between gap-4">
            <div className="flex gap-2">
              <Button 
                variant={viewMode === 'week' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setViewMode('week')}
              >
                Woche
              </Button>
              <Button 
                variant={viewMode === 'month' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setViewMode('month')}
              >
                Monat
              </Button>
              <Button 
                variant={viewMode === 'year' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setViewMode('year')}
              >
                Jahr
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => {
                  const newDate = new Date(selectedDate);
                  if (viewMode === 'year') {
                    newDate.setFullYear(newDate.getFullYear() - 1);
                  } else if (viewMode === 'month') {
                    newDate.setMonth(newDate.getMonth() - 1);
                  } else {
                    newDate.setDate(newDate.getDate() - 7);
                  }
                  setSelectedDate(newDate);
                }}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              
              <div className="text-sm font-medium min-w-[150px] text-center">
                {viewMode === 'year' 
                  ? format(selectedDate, 'yyyy')
                  : viewMode === 'month' 
                  ? format(selectedDate, 'MMMM yyyy', { locale: de })
                  : `KW ${format(selectedDate, 'w', { locale: de })}`
                }
              </div>
              
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => {
                  const newDate = new Date(selectedDate);
                  if (viewMode === 'year') {
                    newDate.setFullYear(newDate.getFullYear() + 1);
                  } else if (viewMode === 'month') {
                    newDate.setMonth(newDate.getMonth() + 1);
                  } else {
                    newDate.setDate(newDate.getDate() + 7);
                  }
                  setSelectedDate(newDate);
                }}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Einstellungen */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Soll pro Tag (Lektionen)</label>
              <input
                type="number"
                value={sollProTag}
                onChange={(e) => setSollProTag(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <p className="text-xs text-slate-500">Gilt für Montag bis Freitag</p>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Name (optional)</label>
              <input
                type="text"
                placeholder="Ihr Name"
                value={lehrerName}
                onChange={(e) => setLehrerName(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>

          {/* Report */}
          <div ref={printRef}>
            <div className="header text-center mb-6">
              <h1 className="text-2xl font-bold text-blue-700">Zeiterfassung</h1>
              {lehrerName && <p className="text-slate-600">{lehrerName}</p>}
              <p className="text-slate-500">
                {viewMode === 'year'
                  ? format(selectedDate, 'yyyy')
                  : viewMode === 'month' 
                  ? format(selectedDate, 'MMMM yyyy', { locale: de })
                  : `KW ${format(selectedDate, 'w', { locale: de })} | ${format(weekStart, 'dd.MM.yyyy')} - ${format(weekEnd, 'dd.MM.yyyy')}`
                }
              </p>
            </div>

            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-600 text-white">
                  <th className="border border-slate-300 p-3 text-left">Tag</th>
                  <th className="border border-slate-300 p-3">Datum</th>
                  <th className="border border-slate-300 p-3">Soll</th>
                  <th className="border border-slate-300 p-3">Ist</th>
                  <th className="border border-slate-300 p-3">Differenz</th>
                </tr>
              </thead>
              <tbody>
                {stats.dailyStats.map((day, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="border border-slate-200 p-3 font-medium">{day.dayName}</td>
                    <td className="border border-slate-200 p-3 text-center">{day.dateFormatted}</td>
                    <td className="border border-slate-200 p-3 text-center">{day.soll}</td>
                    <td className="border border-slate-200 p-3 text-center font-bold">{day.ist}</td>
                    <td className={`border border-slate-200 p-3 text-center font-bold ${
                      day.diff > 0 ? 'text-green-600 positive' : day.diff < 0 ? 'text-red-600 negative' : ''
                    }`}>
                      {day.diff > 0 ? '+' : ''}{day.diff}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-700 text-white font-bold total-row">
                  <td colSpan="2" className="border border-slate-300 p-3">{viewMode === 'year' ? 'JAHR TOTAL' : viewMode === 'month' ? 'MONAT TOTAL' : 'WOCHE TOTAL'}</td>
                  <td className="border border-slate-300 p-3 text-center">{stats.totalSoll}</td>
                  <td className="border border-slate-300 p-3 text-center">{stats.weekIst}</td>
                  <td className={`border border-slate-300 p-3 text-center ${
                    stats.weekDiff >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {stats.weekDiff > 0 ? '+' : ''}{stats.weekDiff}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="footer mt-6 text-right text-sm text-slate-500">
              Erstellt am {format(new Date(), 'dd.MM.yyyy HH:mm', { locale: de })}
            </div>
          </div>

          {/* Zusammenfassung */}
          <div className={`rounded-xl p-6 text-center ${
            stats.weekDiff >= 0 
              ? 'bg-green-50 border-2 border-green-200' 
              : 'bg-red-50 border-2 border-red-200'
          }`}>
            <p className="text-lg font-medium text-slate-700 mb-2">{viewMode === 'year' ? 'Jahresbilanz' : viewMode === 'month' ? 'Monatsbilanz' : 'Wochenbilanz'}</p>
            <p className={`text-4xl font-bold ${
              stats.weekDiff >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {stats.weekDiff > 0 ? '+' : ''}{stats.weekDiff} Lektionen
            </p>
            <p className="text-sm text-slate-500 mt-2">
              {stats.weekDiff >= 0 
                ? `Sie haben Ihr ${viewMode === 'year' ? 'Jahres' : viewMode === 'month' ? 'Monats' : 'Wochen'}ziel erreicht!` 
                : `Es fehlen noch ${Math.abs(stats.weekDiff)} Lektionen zum Ziel.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}