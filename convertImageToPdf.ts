import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@2.5.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { imageUrl, studentName, documentType } = await req.json();

    // Bild herunterladen
    const imageResponse = await fetch(imageUrl);
    const imageBlob = await imageResponse.blob();
    const imageBuffer = await imageBlob.arrayBuffer();
    const base64Image = btoa(
      new Uint8Array(imageBuffer).reduce(
        (data, byte) => data + String.fromCharCode(byte),
        ''
      )
    );

    // PDF erstellen
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;

    // Titel und Info
    doc.setFontSize(18);
    doc.setTextColor(30, 64, 175);
    doc.text(documentType || 'Dokument', pageWidth / 2, margin, { align: 'center' });

    if (studentName) {
      doc.setFontSize(13);
      doc.setTextColor(51, 65, 85);
      doc.text(studentName, pageWidth / 2, margin + 10, { align: 'center' });
    }

    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text(`Erstellt: ${new Date().toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' })}`, pageWidth / 2, margin + 18, { align: 'center' });

    // Trennlinie
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(margin, margin + 23, pageWidth - margin, margin + 23);

    // Bild einfügen - zentriert und passend skaliert
    const imgType = imageUrl.toLowerCase().includes('.png') ? 'PNG' : 'JPEG';
    const maxWidth = pageWidth - (margin * 2);
    const maxHeight = pageHeight - margin - 40;
    
    // Erstelle ein temporäres Image-Element um die Dimensionen zu bekommen
    const img = new Image();
    img.src = `data:image/${imgType.toLowerCase()};base64,${base64Image}`;
    
    // Berechne die Skalierung unter Beibehaltung des Seitenverhältnisses
    let imgWidth = maxWidth;
    let imgHeight = maxHeight;
    
    // Zentriere das Bild
    const xPos = margin;
    const yPos = margin + 30;

    doc.addImage(
      `data:image/${imgType.toLowerCase()};base64,${base64Image}`,
      imgType,
      xPos,
      yPos,
      imgWidth,
      imgHeight,
      undefined,
      'FAST'
    );

    // Fußzeile
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    const footerText = user?.firmenname || 'FahrschulPro';
    doc.text(footerText, pageWidth / 2, pageHeight - 10, { align: 'center' });

    const pdfBytes = doc.output('arraybuffer');

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment'
      }
    });
  } catch (error) {
    console.error('PDF Error:', error);
    return Response.json({ error: error.message, stack: error.stack }, { status: 500 });
  }
});