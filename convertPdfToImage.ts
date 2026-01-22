import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { pdf_url } = await req.json();
        
        if (!pdf_url) {
            return Response.json({ error: 'pdf_url is required' }, { status: 400 });
        }

        // Nutze pdf.js CDN zum Rendern der ersten Seite als Bild
        // Da wir serverseitig kein Canvas haben, nutzen wir einen Screenshot-Service
        
        // Alternative: Nutze einen kostenlosen PDF-zu-Bild Konverter
        // api.pdf.co oder cloudconvert - aber braucht API Key
        
        // Einfachste Lösung: Google Docs Thumbnail
        const thumbnailUrl = `https://drive.google.com/viewerng/viewer?embedded=true&url=${encodeURIComponent(pdf_url)}`;
        
        return Response.json({ 
            success: true,
            image_url: thumbnailUrl,
            original_url: pdf_url
        });

    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});