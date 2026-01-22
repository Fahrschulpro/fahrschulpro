import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { jsPDF } from 'npm:jspdf@2.5.1';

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
      { key: '07_fahrzeug_starten_sichern', label: '07 - Fahrzeug starten / Sichern des Fahrzeuges' }
    ]
  },
  grundschulung: {
    title: 'GRUNDSCHULUNG',
    manoever: [
      { key: '08_1_blickfuehrung', label: '08.1 - Blickfuehrung / Blicktechnik' },
      { key: '08_2_voraussicht', label: '08.2 - Voraussicht' },
      { key: '09_fahrbahnbenuetzung', label: '09 - Fahrbahnbenuetzung' },
      { key: '10_geschwindigkeit_20_30_50', label: '10 - Geschwindigkeit 20/30/50' },
      { key: '11_geschwindigkeit_60_80', label: '11 - Geschwindigkeit 60/80' },
      { key: '12_anfahren_anhalten_berg', label: '12 - Anfahren und Anhalten am Berg' },
      { key: '13_blicksystematik', label: '13 - Blicksystematik (1-2-3)' },
      { key: '14_einfuegen_verkehr', label: '14 - Einfuegen im Verkehr' },
      { key: '15_einspuren_radstreifen', label: '15 - Einspuren mit/ohne Radstreifen' },
      { key: '16_einspuren_einspurstrecken', label: '16 - Einspuren auf Einspurstrecken' },
      { key: '17_einspuren_tram_busspur', label: '17 - Einspuren Tram-/Busspur' },
      { key: '18_kreisverkehrsplatz', label: '18 - Kreisverkehrsplatz' },
      { key: '19_lichtsignale', label: '19 - Verhalten bei Lichtsignalen' },
      { key: '20_kurvenfahren', label: '20 - Kurvenfahren' }
    ]
  },
  hauptschulung: {
    title: 'HAUPTSCHULUNG',
    manoever: [
      { key: '21_vortritt', label: '21 - Vortritt' },
      { key: '22_steigungen_gefaelle', label: '22 - Steigungen und Gefaelle' },
      { key: '23_verkehrspartner', label: '23 - Verkehrspartner / 3-A-Training' },
      { key: '24_fahrspurwechsel', label: '24 - Fahrspurwechsel' },
      { key: '25_ueberholen_vorbeifahren', label: '25 - Ueberholen und Vorbeifahren' },
      { key: '26_oev_bahnuebergaenge', label: '26 - OeV und Bahnuebergaenge' },
      { key: '27_lueckenbenutzung', label: '27 - Lueckenbenutzung' }
    ]
  },
  perfektionsschulung: {
    title: 'PERFEKTIONSSCHULUNG',
    manoever: [
      { key: '28_wegweiser_navigation', label: '28 - Wegweiser / Navigation' },
      { key: '29_autobahn_autostrassen', label: '29 - Autobahnen und Autostrassen' },
      { key: '30_nacht_schlechte_sicht', label: '30 - Nacht und schlechte Sicht' },
      { key: '31_schwierige_situationen', label: '31 - Schwierige Situationen' }
    ]
  },
  fahrmanoever: {
    title: 'FAHRMANOEVER',
    manoever: [
      { key: '32_sichern_steigung_gefaelle', label: '32 - Sichern in Steigung/Gefaelle' },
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

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { student, bewertungen } = await req.json();
    
    const doc = new jsPDF('landscape'); // Querformat für mehr Platz
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let y = 20;

    // Titel
    doc.setFontSize(20);
    doc.setTextColor(30, 64, 175);
    doc.text('Ausbildungskarte', 20, y);
    
    y += 8;
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    const heute = new Date().toLocaleDateString('de-CH');
    doc.text(`Stand: ${heute}`, 20, y);

    // Schüler-Info Box
    y += 12;
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(15, y, pageWidth - 30, 28, 3, 3, 'F');
    
    y += 8;
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Vorname:', 20, y);
    doc.text('Nachname:', 70, y);
    doc.text('Geburtsdatum:', 120, y);
    
    y += 5;
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text(student.vorname || '-', 20, y);
    doc.text(student.nachname || '-', 70, y);
    const geb = student.geburtsdatum ? new Date(student.geburtsdatum).toLocaleDateString('de-CH') : '-';
    doc.text(geb, 120, y);
    
    y += 8;
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Halter-Nr.:', 20, y);
    doc.text('Adresse:', 70, y);
    
    y += 5;
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text(student.halter_nr || '-', 20, y);
    const adresse = [student.adresse, student.plz, student.ort].filter(Boolean).join(', ') || '-';
    doc.text(adresse, 70, y);

    y += 15;

    // Lektionsnummern Header (1-45) - nur auf erster Seite
    const colWidth = 4.8;
    const startX = 75;
    const maxLektionen = 45;
    
    doc.setFillColor(255, 223, 0);
    doc.rect(15, y, startX - 15, 7, 'F');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text('Lektionen', 20, y + 5);
    
    // Lektionsnummern 1-45
    for (let i = 1; i <= maxLektionen; i++) {
      doc.setFillColor(255, 223, 0);
      doc.rect(startX + (i - 1) * colWidth, y, colWidth, 7, 'F');
      doc.setFontSize(6);
      doc.setTextColor(30, 41, 59);
      doc.text(String(i), startX + (i - 1) * colWidth + colWidth / 2, y + 5, { align: 'center' });
    }
    
    y += 10;

    // Kategorien und Manöver
    Object.values(categories).forEach(cat => {
      // Prüfen ob neue Seite nötig
      if (y > 260) {
        doc.addPage();
        y = 20;
      }

      // Kategorie-Header
      doc.setFillColor(30, 41, 59);
      doc.rect(15, y, pageWidth - 30, 7, 'F');
      doc.setFontSize(9);
      doc.setTextColor(255, 255, 255);
      doc.text(cat.title, 20, y + 5);
      y += 10;

      // Manöver
      cat.manoever.forEach((m, idx) => {
        if (y > pageHeight - 30) {
          doc.addPage('landscape');
          y = 20;
        }

        const bewList = bewertungen[m.key] || [];
        
        // Zeile für Manöver
        const cellHeight = 5;
        const cellY = y - 2;
        
        // Hintergrund
        if (idx % 2 === 0) {
          doc.setFillColor(248, 250, 252);
          doc.rect(15, cellY, startX - 15, cellHeight, 'F');
        }

        // Manöver-Label
        doc.setFontSize(6);
        doc.setTextColor(51, 65, 85);
        const labelText = m.label.length > 40 ? m.label.substring(0, 40) + '...' : m.label;
        doc.text(labelText, 17, y);
        
        // Bewertungen in Lektionsspalten
        for (let i = 1; i <= maxLektionen; i++) {
          const cellX = startX + (i - 1) * colWidth;

          // Karierte Zelle
          if (idx % 2 === 0) {
            doc.setFillColor(248, 250, 252);
            doc.rect(cellX, cellY, colWidth, cellHeight, 'F');
          }

          doc.setDrawColor(220, 220, 220);
          doc.setLineWidth(0.1);
          doc.rect(cellX, cellY, colWidth, cellHeight);

          // Bewertung anzeigen wenn vorhanden
          if (Array.isArray(bewList)) {
            const bewertungForLektion = bewList.find(b => b.lektion === i);
            if (bewertungForLektion) {
              const bew = bewertungForLektion.bewertung;

              let bewColor = [148, 163, 184];
              if (bew === 5) bewColor = [34, 197, 94];
              else if (bew === 4) bewColor = [132, 204, 22];
              else if (bew === 3) bewColor = [234, 179, 8];
              else if (bew === 2) bewColor = [249, 115, 22];
              else if (bew === 1) bewColor = [239, 68, 68];

              doc.setTextColor(...bewColor);
              doc.setFontSize(7);
              doc.text(String(bew), cellX + colWidth / 2, y, { align: 'center' });
            }
          }
        }
        
        y += cellHeight;
      });

      y += 5;
    });

    // Legende
    if (y > 250) {
      doc.addPage();
      y = 20;
    }
    
    y += 5;
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(15, y, pageWidth - 30, 12, 2, 2, 'F');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text('Bewertungsskala: 0 = Nicht begonnen | 1 = Erklaert | 2 = Geuebt | 3 = Teilweise selbstaendig | 4 = Mehrheitlich selbstaendig | 5 = Pruefungsreif', 20, y + 7);

    const pdfBytes = doc.output('arraybuffer');

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=Ausbildungskarte_${student.vorname}_${student.nachname}.pdf`
      }
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});