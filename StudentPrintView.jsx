import React, { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Printer, Mail, X } from 'lucide-react';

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
  fahrmanover: {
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

const pruefungStatusLabels = {
  'nicht_angetreten': 'Nicht angetreten',
  'bestanden': 'Bestanden ✓',
  'nicht_bestanden': 'Nicht bestanden ✗'
};

export default function StudentPrintView({ student, onClose }) {
  const printRef = useRef();

  const { data: bewertungen = [] } = useQuery({
    queryKey: ['manoever-bewertungen', student.id],
    queryFn: () => base44.entities.ManoeverBewertung.filter({ student_id: student.id })
  });

  const { data: lessons = [] } = useQuery({
    queryKey: ['lessons', student.id],
    queryFn: () => base44.entities.Fahrstunde.filter({ student_id: student.id }, '-datum')
  });

  const completedLessons = lessons.filter(l => l.status === 'abgeschlossen');

  const getLatestBewertung = (manoeverKey) => {
    const manoeverBewertungen = bewertungen
      .filter(b => b.manoever === manoeverKey)
      .sort((a, b) => new Date(b.datum) - new Date(a.datum));
    return manoeverBewertungen[0];
  };

  const handlePrint = () => {
    const printWindow = window.open('', '', 'height=800,width=1000');
    printWindow.document.write('<html><head><title>Schülerblatt - ' + student.vorname + ' ' + student.nachname + '</title>');
    printWindow.document.write('<style>');
    printWindow.document.write(`
      @media print { 
        .page-break { page-break-before: always; }
      }
      body { font-family: Arial, sans-serif; padding: 20px; font-size: 11px; }
      .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #1e40af; padding-bottom: 15px; }
      .header h1 { font-size: 20px; margin: 0 0 5px 0; color: #1e40af; }
      .header p { margin: 3px 0; color: #666; }
      .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px; }
      .info-box { background: #f8fafc; padding: 10px; border-radius: 5px; border: 1px solid #e2e8f0; }
      .info-box h3 { margin: 0 0 8px 0; font-size: 12px; color: #1e40af; }
      .info-row { display: flex; justify-content: space-between; margin: 4px 0; }
      .pruefung-box { background: ${student.pruefung_status === 'bestanden' ? '#dcfce7' : student.pruefung_status === 'nicht_bestanden' ? '#fee2e2' : '#f1f5f9'}; 
        padding: 12px; border-radius: 5px; margin-bottom: 20px; text-align: center; }
      .pruefung-box h3 { margin: 0; font-size: 14px; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
      th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: left; font-size: 10px; }
      th { background-color: #1e40af; color: white; font-weight: bold; }
      .category-header { background: #334155; color: white; font-weight: bold; }
      .bewertung { text-align: center; font-weight: bold; }
      .bewertung-0 { background: #f1f5f9; }
      .bewertung-1 { background: #fee2e2; }
      .bewertung-2 { background: #ffedd5; }
      .bewertung-3 { background: #fef9c3; }
      .bewertung-4 { background: #ecfccb; }
      .bewertung-5 { background: #dcfce7; }
      .lessons-table th { background: #059669; }
      .footer { margin-top: 30px; text-align: right; font-size: 10px; color: #666; border-top: 1px solid #ddd; padding-top: 10px; }
      .stats-row { display: flex; gap: 20px; margin-bottom: 15px; }
      .stat-box { flex: 1; background: #f0f9ff; padding: 10px; border-radius: 5px; text-align: center; border: 1px solid #bae6fd; }
      .stat-box .number { font-size: 24px; font-weight: bold; color: #1e40af; }
      .stat-box .label { font-size: 10px; color: #666; }
    `);
    printWindow.document.write('</style></head><body>');
    printWindow.document.write(printRef.current.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  const handleEmail = async () => {
    if (!student.email) {
      alert('Keine E-Mail-Adresse vorhanden');
      return;
    }
    
    try {
      await base44.integrations.Core.SendEmail({
        to: student.email,
        subject: `Ausbildungsstand - ${student.vorname} ${student.nachname}`,
        body: `Hallo ${student.vorname},\n\nanbei dein aktueller Ausbildungsstand.\n\nAbsolvierte Fahrstunden: ${completedLessons.length}\nVerfügbare Lektionen: ${student.verfuegbare_lektionen || 0}\nPrüfungsstatus: ${pruefungStatusLabels[student.pruefung_status || 'nicht_angetreten']}\n\nBitte öffne die App für eine detaillierte Übersicht.\n\nDeine Fahrschule`
      });
      alert('E-Mail wurde gesendet!');
    } catch (error) {
      alert('Fehler: ' + error.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold">Schülerblatt drucken</h2>
          <div className="flex gap-2">
            <Button onClick={handlePrint} variant="outline">
              <Printer className="w-4 h-4 mr-2" />
              Drucken / PDF
            </Button>
            <Button onClick={handleEmail}>
              <Mail className="w-4 h-4 mr-2" />
              Per E-Mail
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div ref={printRef} className="p-6">
          {/* Header */}
          <div className="header">
            <h1>Ausbildungsnachweis</h1>
            <p style={{ fontSize: '18px', fontWeight: 'bold', margin: '10px 0' }}>
              {student.vorname} {student.nachname}
            </p>
            <p>Führerscheinklasse {student.fuehrerscheinklasse}</p>
          </div>

          {/* Info Grid */}
          <div className="info-grid">
            <div className="info-box">
              <h3>Persönliche Daten</h3>
              <div className="info-row"><span>E-Mail:</span><span>{student.email || '-'}</span></div>
              <div className="info-row"><span>Telefon:</span><span>{student.telefon || '-'}</span></div>
              <div className="info-row"><span>Geburtsdatum:</span><span>{student.geburtsdatum ? format(new Date(student.geburtsdatum), 'dd.MM.yyyy') : '-'}</span></div>
            </div>
            <div className="info-box">
              <h3>Ausbildungsstand</h3>
              <div className="info-row"><span>Fahrstunden:</span><span>{completedLessons.length}</span></div>
              <div className="info-row"><span>Verfügbare Lektionen:</span><span>{student.verfuegbare_lektionen || 0}</span></div>
              <div className="info-row"><span>Theorie:</span><span>{student.theorie_bestanden ? 'Bestanden' : 'Offen'}</span></div>
            </div>
          </div>

          {/* Prüfungsstatus */}
          <div className="pruefung-box">
            <h3>Praktische Prüfung: {pruefungStatusLabels[student.pruefung_status || 'nicht_angetreten']}</h3>
            {student.pruefung_kommentar && <p style={{ margin: '5px 0 0 0', fontSize: '11px' }}>{student.pruefung_kommentar}</p>}
          </div>

          {/* Bewertungsskala */}
          <div style={{ background: '#f0f9ff', padding: '10px', borderRadius: '5px', marginBottom: '15px', fontSize: '10px' }}>
            <strong>Bewertungsskala:</strong> 0 = Nicht begonnen | 1 = Erklärt | 2 = Geübt | 3 = Teilweise selbständig | 4 = Mehrheitlich selbständig | 5 = Prüfungsreif
          </div>

          {/* Manöver Tabelle */}
          <table>
            <thead>
              <tr>
                <th style={{ width: '70%' }}>Thema</th>
                <th style={{ width: '15%' }}>Bewertung</th>
                <th style={{ width: '15%' }}>Datum</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(categories).map(([key, category]) => (
                <React.Fragment key={key}>
                  <tr className="category-header">
                    <td colSpan="3">{category.title}</td>
                  </tr>
                  {category.manoever.map((m) => {
                    const bew = getLatestBewertung(m.key);
                    return (
                      <tr key={m.key}>
                        <td>{m.label}</td>
                        <td className={`bewertung bewertung-${bew?.bewertung || 0}`}>
                          {bew?.bewertung || '-'}
                        </td>
                        <td>{bew?.datum ? format(new Date(bew.datum), 'dd.MM.yy') : '-'}</td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              ))}
            </tbody>
          </table>

          {/* Fahrstunden Liste */}
          {completedLessons.length > 0 && (
            <>
              <div className="page-break"></div>
              <h3 style={{ marginTop: '20px', marginBottom: '10px' }}>Absolvierte Fahrstunden ({completedLessons.length})</h3>
              <table className="lessons-table">
                <thead>
                  <tr>
                    <th>Datum</th>
                    <th>Uhrzeit</th>
                    <th>Dauer</th>
                    <th>Typ</th>
                    <th>Themen</th>
                    <th>Bewertung</th>
                  </tr>
                </thead>
                <tbody>
                  {completedLessons.map((lesson) => (
                    <tr key={lesson.id}>
                      <td>{format(new Date(lesson.datum), 'dd.MM.yyyy')}</td>
                      <td>{lesson.uhrzeit}</td>
                      <td>{lesson.dauer} Min</td>
                      <td>{lesson.typ}</td>
                      <td>{lesson.themen || '-'}</td>
                      <td className="bewertung">{lesson.bewertung || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          <div className="footer">
            Erstellt am {format(new Date(), 'dd.MM.yyyy HH:mm', { locale: de })}
          </div>
        </div>
      </div>
    </div>
  );
}