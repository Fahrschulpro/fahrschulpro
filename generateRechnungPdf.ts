import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { jsPDF } from 'npm:jspdf@2.5.1';
import QRCode from 'npm:qrcode@1.5.4';



const aboLabels = {
  '5er_abo_aktion': '5er Abo (Aktion)',
  '5er_abo_normal': '5er Abo',
  '10er_abo': '10er Abo',
  '15er_abo': '15er Abo',
  '20er_abo': '20er Abo',
  'einzellektion': 'Einzellektion (45 Min)',
  'doppellektion': 'Doppellektion (90 Min)',
  'pruefung': 'Pruefungsfahrt',
  'sonstiges': 'Sonstiges'
};

// Umlaute ersetzen für PDF-Kompatibilität
function replaceUmlauts(str) {
  if (!str) return '';
  return str
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/Ä/g, 'Ae')
    .replace(/Ö/g, 'Oe')
    .replace(/Ü/g, 'Ue')
    .replace(/ß/g, 'ss');
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('de-CH');
}

function formatIBAN(iban) {
  if (!iban) return '';
  return iban.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
}

function formatAmount(amount) {
  return amount?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') || '0.00';
}

// Swiss QR-Code payload generator (ISO 20022) - Exakt nach SIX-Spezifikation
// Struktur: Genau 31 Zeilen für Basisformat (ohne Alternative Procedures)
function generateSwissQRPayload(data) {
  // IBAN bereinigen
  const cleanIban = (data.iban || '').replace(/\s/g, '').toUpperCase();
  
  // Betrag formatieren (ohne Tausendertrennzeichen)
  const amount = data.amount ? data.amount.toFixed(2) : '';
  
  // SPC-Datenstruktur gemäss Swiss Implementation Guidelines QR-bill v2.2
  // Adresstyp K = Kombiniert (Name, Strasse+Nr, PLZ+Ort)
  const lines = [
    'SPC',                                              // 1: QR Type (fix)
    '0200',                                             // 2: Version (fix)
    '1',                                                // 3: Coding Type UTF-8 (fix)
    cleanIban,                                          // 4: IBAN des Zahlungsempfängers
    'K',                                                // 5: Adresstyp Zahlungsempfänger (K=kombiniert)
    (data.creditorName || '').substring(0, 70),         // 6: Name Zahlungsempfänger
    (data.creditorStreet || '').substring(0, 70),       // 7: Strasse + Hausnummer ODER Adresszeile 1
    (data.creditorCity || '').substring(0, 70),         // 8: PLZ + Ort ODER Adresszeile 2
    '',                                                 // 9: (leer bei Typ K)
    '',                                                 // 10: (leer bei Typ K)
    'CH',                                               // 11: Land Zahlungsempfänger
    '',                                                 // 12: Endgültiger Zahlungsempfänger - Typ (leer)
    '',                                                 // 13: Endgültiger Zahlungsempfänger - Name
    '',                                                 // 14: Endgültiger Zahlungsempfänger - Strasse
    '',                                                 // 15: Endgültiger Zahlungsempfänger - PLZ+Ort
    '',                                                 // 16: (leer)
    '',                                                 // 17: (leer)
    '',                                                 // 18: Endgültiger Zahlungsempfänger - Land
    amount,                                             // 19: Betrag
    'CHF',                                              // 20: Währung
    'K',                                                // 21: Adresstyp Zahlungspflichtiger (K=kombiniert)
    (data.debtorName || '').substring(0, 70),           // 22: Name Zahlungspflichtiger
    (data.debtorStreet || '').substring(0, 70),         // 23: Strasse + Hausnummer
    (data.debtorCity || '').substring(0, 70),           // 24: PLZ + Ort
    '',                                                 // 25: (leer bei Typ K)
    '',                                                 // 26: (leer bei Typ K)
    'CH',                                               // 27: Land Zahlungspflichtiger
    'NON',                                              // 28: Referenztyp (NON = ohne Referenz)
    '',                                                 // 29: Referenz (leer bei NON)
    (data.message || '').substring(0, 140),             // 30: Zusätzliche Informationen (unstrukturiert)
    'EPD'                                               // 31: Trailer (fix)
  ];
  
  return lines.join('\n');
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { rechnung, student, fahrlehrer } = await req.json();
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    let y = 20;

    // ========== OBERER BEREICH: RECHNUNGSDETAILS ==========
    
    // Firmenname und Adresse (RECHTS)
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(replaceUmlauts(fahrlehrer.firmenname || 'Fahrschule'), pageWidth - 20, y, { align: 'right' });
    
    y += 6;
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    if (fahrlehrer.adresse) {
      doc.text(replaceUmlauts(fahrlehrer.adresse), pageWidth - 20, y, { align: 'right' });
      y += 5;
    }
    doc.text(replaceUmlauts(`${fahrlehrer.plz || ''} ${fahrlehrer.ort || ''}`), pageWidth - 20, y, { align: 'right' });
    y += 5;
    if (fahrlehrer.telefon) {
      doc.text(`Tel: ${fahrlehrer.telefon}`, pageWidth - 20, y, { align: 'right' });
      y += 5;
    }
    if (fahrlehrer.email) {
      doc.text(replaceUmlauts(fahrlehrer.email), pageWidth - 20, y, { align: 'right' });
    }
    
    // Empfaenger (LINKS)
    let leftY = 20;
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    doc.text('Rechnungsempfaenger:', 20, leftY);
    
    leftY += 6;
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(replaceUmlauts(`${student.vorname} ${student.nachname}`), 20, leftY);
    
    if (student.adresse) {
      leftY += 5;
      doc.setFontSize(10);
      doc.text(replaceUmlauts(student.adresse), 20, leftY);
    }
    if (student.plz || student.ort) {
      leftY += 5;
      doc.text(replaceUmlauts(`${student.plz || ''} ${student.ort || ''}`), 20, leftY);
    }
    
    // Rechnungstitel
    y = 60;
    doc.setFontSize(22);
    doc.setTextColor(0, 0, 0);
    doc.text('RECHNUNG', 20, y);
    
    // Rechnungsinfos rechts
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text(`Nr. ${rechnung.rechnungsnummer || rechnung.id}`, pageWidth - 20, 60, { align: 'right' });
    doc.text(`Datum: ${formatDate(rechnung.datum)}`, pageWidth - 20, 67, { align: 'right' });
    doc.text(replaceUmlauts(`Ort: ${fahrlehrer.ort || ''}`), pageWidth - 20, 74, { align: 'right' });
    
    // Leistungstabelle
    y = 90;
    
    // Tabellen-Header
    doc.setFillColor(0, 0, 0);
    doc.rect(20, y, pageWidth - 40, 10, 'F');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text('Beschreibung', 25, y + 7);
    doc.text('Betrag', pageWidth - 25, y + 7, { align: 'right' });
    
    // Leistungszeile
    y += 10;
    doc.setFillColor(245, 245, 245);
    doc.rect(20, y, pageWidth - 40, 12, 'F');
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    const leistung = aboLabels[rechnung.abo_typ] || rechnung.beschreibung || 'Fahrausbildung';
    doc.text(replaceUmlauts(leistung), 25, y + 8);
    doc.text(`CHF ${rechnung.betrag?.toFixed(2)}`, pageWidth - 25, y + 8, { align: 'right' });
    
    // Beschreibung falls vorhanden
    if (rechnung.beschreibung && rechnung.abo_typ) {
      y += 12;
      doc.setFillColor(255, 255, 255);
      doc.rect(20, y, pageWidth - 40, 10, 'F');
      doc.setFontSize(9);
      doc.setTextColor(80, 80, 80);
      doc.text(replaceUmlauts(rechnung.beschreibung), 25, y + 7);
    }
    
    // Gesamtbetrag
    y += 18;
    doc.setDrawColor(200, 200, 200);
    doc.line(20, y, pageWidth - 20, y);
    y += 10;
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Gesamtbetrag:', 25, y);
    doc.setFontSize(14);
    doc.text(`CHF ${rechnung.betrag?.toFixed(2)}`, pageWidth - 25, y, { align: 'right' });
    
    // Faelligkeitsdatum
    if (rechnung.faellig_datum) {
      y += 8;
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      doc.text(`Zahlbar bis: ${formatDate(rechnung.faellig_datum)}`, 25, y);
    }

    // ========== SWISS QR-RECHNUNG (Einzahlungsschein) ==========
    // Position: Unterer Bereich der Seite (105mm Höhe gemäss Standard)
    const qrBillY = pageHeight - 105; // 105mm vom unteren Rand
    
    // Trennlinie mit Schere-Symbol
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.3);
    doc.setLineDashPattern([2, 2], 0);
    doc.line(0, qrBillY, pageWidth, qrBillY);
    doc.setLineDashPattern([], 0);
    
    // Empfangsschein (links, 62mm breit)
    const empfangX = 5;
    let empfangY = qrBillY + 5;
    
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text('Empfangsschein', empfangX, empfangY);
    
    empfangY += 8;
    doc.setFontSize(6);
    doc.text('Konto / Zahlbar an', empfangX, empfangY);
    empfangY += 3;
    doc.setFontSize(8);
    doc.text(formatIBAN(fahrlehrer.iban || ''), empfangX, empfangY);
    empfangY += 4;
    doc.text(replaceUmlauts(fahrlehrer.kontoinhaber || fahrlehrer.firmenname || ''), empfangX, empfangY);
    const bankAdresse = fahrlehrer.bank_adresse || fahrlehrer.adresse;
    const bankPlz = fahrlehrer.bank_plz || fahrlehrer.plz;
    const bankOrt = fahrlehrer.bank_ort || fahrlehrer.ort;
    if (bankAdresse) {
      empfangY += 3;
      doc.text(replaceUmlauts(bankAdresse), empfangX, empfangY);
    }
    empfangY += 3;
    doc.text(replaceUmlauts(`${bankPlz || ''} ${bankOrt || ''}`), empfangX, empfangY);
    
    empfangY += 8;
    doc.setFontSize(6);
    doc.text('Zahlbar durch', empfangX, empfangY);
    empfangY += 3;
    doc.setFontSize(8);
    doc.text(replaceUmlauts(`${student.vorname} ${student.nachname}`), empfangX, empfangY);
    if (student.adresse) {
      empfangY += 3;
      doc.text(replaceUmlauts(student.adresse), empfangX, empfangY);
    }
    empfangY += 3;
    doc.text(replaceUmlauts(`${student.plz || ''} ${student.ort || ''}`), empfangX, empfangY);
    
    // Waehrung und Betrag (Empfangsschein)
    empfangY = qrBillY + 80;
    doc.setFontSize(6);
    doc.text('Waehrung', empfangX, empfangY);
    doc.text('Betrag', empfangX + 20, empfangY);
    empfangY += 4;
    doc.setFontSize(8);
    doc.text('CHF', empfangX, empfangY);
    doc.text(formatAmount(rechnung.betrag), empfangX + 20, empfangY);
    
    // Annahmestelle
    empfangY += 10;
    doc.setFontSize(6);
    doc.text('Annahmestelle', empfangX + 35, empfangY, { align: 'right' });
    
    // Vertikale Trennlinie
    doc.setLineWidth(0.3);
    doc.line(62, qrBillY, 62, pageHeight);
    
    // ========== ZAHLTEIL (rechts) ==========
    const zahlteilX = 67;
    let zahlteilY = qrBillY + 5;
    
    doc.setFontSize(11);
    doc.text('Zahlteil', zahlteilX, zahlteilY);
    
    // QR-Code generieren
    if (fahrlehrer.iban) {
      const creditorStreet = fahrlehrer.bank_adresse || fahrlehrer.adresse || '';
      const creditorPlz = fahrlehrer.bank_plz || fahrlehrer.plz || '';
      const creditorOrt = fahrlehrer.bank_ort || fahrlehrer.ort || '';
      const qrPayload = generateSwissQRPayload({
        iban: fahrlehrer.iban,
        creditorName: fahrlehrer.kontoinhaber || fahrlehrer.firmenname || '',
        creditorStreet: creditorStreet,
        creditorCity: `${creditorPlz} ${creditorOrt}`,
        amount: rechnung.betrag,
        debtorName: `${student.vorname} ${student.nachname}`,
        debtorStreet: student.adresse || '',
        debtorCity: `${student.plz || ''} ${student.ort || ''}`,
        reference: rechnung.rechnungsnummer || rechnung.id,
        message: ''
      });
      
      // Swiss QR Code nach SIX-Spezifikationen:
      // - 46x46mm (ohne ruhige Zone)
      // - Error Correction Level M
      // - Schwarze Module auf weissem Hintergrund
      
      // QR-Code Grösse und Position
      const qrSize = 46;  // 46x46mm gemäss Swiss QR Standard
      const qrX = zahlteilX;
      const qrY = qrBillY + 10;
      
      // QR-Code Matrix generieren
      const qrMatrix = QRCode.create(qrPayload, {
        errorCorrectionLevel: 'M'
      });
      
      const modules = qrMatrix.modules;
      const moduleCount = modules.size;
      const moduleSize = qrSize / moduleCount;  // Grösse jedes Moduls in mm
      
      // Weisser Hintergrund für QR-Code
      doc.setFillColor(255, 255, 255);
      doc.rect(qrX, qrY, qrSize, qrSize, 'F');
      
      // Schwarze Module zeichnen - pixelgenau
      doc.setFillColor(0, 0, 0);
      for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
          if (modules.get(row, col)) {
            const x = qrX + col * moduleSize;
            const y = qrY + row * moduleSize;
            doc.rect(x, y, moduleSize, moduleSize, 'F');
          }
        }
      }
      
      // Schweizer Kreuz in der Mitte (7x7mm gemäss SIX Spezifikation)
      const crossSize = 7;
      const crossX = qrX + (qrSize - crossSize) / 2;
      const crossY = qrY + (qrSize - crossSize) / 2;
      
      // Weisser Hintergrund für Kreuz
      doc.setFillColor(255, 255, 255);
      doc.rect(crossX, crossY, crossSize, crossSize, 'F');
      
      // Schwarzes Quadrat
      doc.setFillColor(0, 0, 0);
      const blackMargin = 0.5;
      doc.rect(crossX + blackMargin, crossY + blackMargin, crossSize - blackMargin * 2, crossSize - blackMargin * 2, 'F');
      
      // Weisses Kreuz (exakte Proportionen)
      doc.setFillColor(255, 255, 255);
      const armWidth = 1.2;
      const armLength = 4.2;
      const centerX = crossX + crossSize / 2;
      const centerY = crossY + crossSize / 2;
      // Horizontaler Arm
      doc.rect(centerX - armLength / 2, centerY - armWidth / 2, armLength, armWidth, 'F');
      // Vertikaler Arm
      doc.rect(centerX - armWidth / 2, centerY - armLength / 2, armWidth, armLength, 'F');
    }
    
    // Informationen rechts neben QR-Code
    const infoX = 118;
    let infoY = qrBillY + 10;
    
    doc.setFontSize(6);
    doc.text('Konto / Zahlbar an', infoX, infoY);
    infoY += 3;
    doc.setFontSize(8);
    doc.text(formatIBAN(fahrlehrer.iban || ''), infoX, infoY);
    infoY += 4;
    doc.text(replaceUmlauts(fahrlehrer.kontoinhaber || fahrlehrer.firmenname || ''), infoX, infoY);
    const bankAdresseZahlteil = fahrlehrer.bank_adresse || fahrlehrer.adresse;
    const bankPlzZahlteil = fahrlehrer.bank_plz || fahrlehrer.plz;
    const bankOrtZahlteil = fahrlehrer.bank_ort || fahrlehrer.ort;
    if (bankAdresseZahlteil) {
      infoY += 3;
      doc.text(replaceUmlauts(bankAdresseZahlteil), infoX, infoY);
    }
    infoY += 3;
    doc.text(replaceUmlauts(`${bankPlzZahlteil || ''} ${bankOrtZahlteil || ''}`), infoX, infoY);
    
    infoY += 8;
    doc.setFontSize(6);
    doc.text('Zusaetzliche Informationen', infoX, infoY);
    infoY += 3;
    doc.setFontSize(8);
    doc.text(`Rechnung ${rechnung.rechnungsnummer || rechnung.id}`, infoX, infoY);
    infoY += 3;
    doc.text(`vom ${formatDate(rechnung.datum)}`, infoX, infoY);
    
    infoY += 8;
    doc.setFontSize(6);
    doc.text('Zahlbar durch', infoX, infoY);
    infoY += 3;
    doc.setFontSize(8);
    doc.text(replaceUmlauts(`${student.vorname} ${student.nachname}`), infoX, infoY);
    if (student.adresse) {
      infoY += 3;
      doc.text(replaceUmlauts(student.adresse), infoX, infoY);
    }
    infoY += 3;
    doc.text(replaceUmlauts(`${student.plz || ''} ${student.ort || ''}`), infoX, infoY);
    
    // Waehrung und Betrag (Zahlteil)
    const betragY = qrBillY + 62;
    doc.setFontSize(6);
    doc.text('Waehrung', zahlteilX, betragY);
    doc.text('Betrag', zahlteilX + 20, betragY);
    doc.setFontSize(10);
    doc.text('CHF', zahlteilX, betragY + 5);
    doc.text(formatAmount(rechnung.betrag), zahlteilX + 20, betragY + 5);

    const pdfBytes = doc.output('arraybuffer');

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=Rechnung_${rechnung.rechnungsnummer || rechnung.id}.pdf`
      }
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});