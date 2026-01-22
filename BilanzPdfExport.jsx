import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { X, Download, Mail, MessageCircle, Loader2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

export default function BilanzPdfExport({ 
  onClose, 
  zeitraum, 
  selectedYear, 
  selectedMonth, 
  data,
  students 
}) {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);

  const monate = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];

  const getStudentName = (studentId) => {
    const student = students.find(s => s.id === studentId);
    return student ? `${student.vorname} ${student.nachname}` : 'Unbekannt';
  };

  const zeitraumText = zeitraum === 'monat' 
    ? `${monate[selectedMonth]} ${selectedYear}` 
    : `Jahr ${selectedYear}`;

  const generateHtmlContent = () => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Geschäftsbilanz ${zeitraumText}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
          h1 { color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 10px; }
          .summary { display: flex; gap: 20px; margin: 30px 0; }
          .summary-box { flex: 1; padding: 20px; border-radius: 10px; text-align: center; }
          .einnahmen { background: #dcfce7; color: #166534; }
          .ausgaben { background: #fee2e2; color: #991b1b; }
          .gewinn { background: #dbeafe; color: #1e40af; }
          .verlust { background: #ffedd5; color: #9a3412; }
          .amount { font-size: 28px; font-weight: bold; margin-top: 10px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
          th { background: #f8fafc; font-weight: 600; }
          .section-title { margin-top: 40px; color: #374151; }
          .positive { color: #16a34a; }
          .negative { color: #dc2626; }
          .footer { margin-top: 40px; text-align: center; color: #9ca3af; font-size: 12px; }
        </style>
      </head>
      <body>
        <h1>Geschäftsbilanz</h1>
        <p style="color: #6b7280;">Zeitraum: ${zeitraumText}</p>
        
        <div class="summary">
          <div class="summary-box einnahmen">
            <div>Einnahmen</div>
            <div class="amount">CHF ${data.totalEinnahmen.toFixed(2)}</div>
          </div>
          <div class="summary-box ausgaben">
            <div>Ausgaben</div>
            <div class="amount">CHF ${data.totalAusgaben.toFixed(2)}</div>
          </div>
          <div class="summary-box ${data.gewinn >= 0 ? 'gewinn' : 'verlust'}">
            <div>${data.gewinn >= 0 ? 'Gewinn' : 'Verlust'}</div>
            <div class="amount">CHF ${Math.abs(data.gewinn).toFixed(2)}</div>
          </div>
        </div>

        <h2 class="section-title">Einnahmen (${data.zahlungen.length} Positionen)</h2>
        <table>
          <thead>
            <tr>
              <th>Datum</th>
              <th>Schüler</th>
              <th>Beschreibung</th>
              <th style="text-align: right;">Betrag</th>
            </tr>
          </thead>
          <tbody>
            ${data.zahlungen.map(z => `
              <tr>
                <td>${format(parseISO(z.datum), 'dd.MM.yyyy')}</td>
                <td>${getStudentName(z.student_id)}</td>
                <td>${z.beschreibung || '-'}</td>
                <td style="text-align: right;" class="positive">+CHF ${z.betrag?.toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <h2 class="section-title">Ausgaben (${data.ausgaben.length} Positionen)</h2>
        <table>
          <thead>
            <tr>
              <th>Datum</th>
              <th>Firma</th>
              <th>Beschreibung</th>
              <th style="text-align: right;">Betrag</th>
            </tr>
          </thead>
          <tbody>
            ${data.ausgaben.map(a => `
              <tr>
                <td>${format(parseISO(a.datum), 'dd.MM.yyyy')}</td>
                <td>${a.firma || '-'}</td>
                <td>${a.beschreibung || '-'}</td>
                <td style="text-align: right;" class="negative">-CHF ${a.betrag?.toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          Erstellt am ${format(new Date(), 'dd.MM.yyyy HH:mm', { locale: de })}
        </div>
      </body>
      </html>
    `;
  };

  const handleDownload = () => {
    const content = generateHtmlContent();
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Geschaeftsbilanz_${zeitraumText.replace(' ', '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Bilanz heruntergeladen');
  };

  const handlePrint = () => {
    const content = generateHtmlContent();
    const printWindow = window.open('', '_blank');
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
  };

  const handleEmail = async () => {
    if (!email) {
      toast.error('Bitte E-Mail eingeben');
      return;
    }
    setSending(true);
    try {
      const content = generateHtmlContent();
      await base44.integrations.Core.SendEmail({
        to: email,
        subject: `Geschäftsbilanz ${zeitraumText}`,
        body: content
      });
      toast.success('E-Mail gesendet');
      onClose();
    } catch (error) {
      toast.error('Fehler beim Senden');
    } finally {
      setSending(false);
    }
  };

  const handleWhatsApp = () => {
    const text = `Geschäftsbilanz ${zeitraumText}%0A%0AEinnahmen: CHF ${data.totalEinnahmen.toFixed(2)}%0AAusgaben: CHF ${data.totalAusgaben.toFixed(2)}%0A${data.gewinn >= 0 ? 'Gewinn' : 'Verlust'}: CHF ${Math.abs(data.gewinn).toFixed(2)}`;
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="border-b border-slate-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-semibold">Bilanz exportieren</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-slate-50 rounded-xl p-4 text-center">
            <div className="text-sm text-slate-500">Zeitraum</div>
            <div className="text-xl font-bold text-slate-900">{zeitraumText}</div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
              <div className="text-green-600">+CHF {data.totalEinnahmen.toFixed(2)}</div>
              <div className="text-red-600">-CHF {data.totalAusgaben.toFixed(2)}</div>
              <div className={data.gewinn >= 0 ? 'text-blue-600' : 'text-orange-600'}>
                = CHF {data.gewinn.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button onClick={handleDownload} variant="outline" className="flex-col h-auto py-4">
              <Download className="w-6 h-6 mb-1" />
              <span>Herunterladen</span>
            </Button>
            <Button onClick={handlePrint} variant="outline" className="flex-col h-auto py-4">
              <FileText className="w-6 h-6 mb-1" />
              <span>Drucken/PDF</span>
            </Button>
          </div>

          <div className="border-t pt-4 space-y-3">
            <Label>Per E-Mail senden</Label>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="email@beispiel.ch"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button onClick={handleEmail} disabled={sending} className="bg-blue-600 hover:bg-blue-700">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <Button onClick={handleWhatsApp} variant="outline" className="w-full">
            <MessageCircle className="w-4 h-4 mr-2" />
            Per WhatsApp teilen
          </Button>
        </div>
      </div>
    </div>
  );
}