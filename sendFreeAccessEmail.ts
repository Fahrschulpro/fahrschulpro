import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const smtpUser = Deno.env.get('IONOS_SMTP_USER');
        const smtpPassword = Deno.env.get('IONOS_SMTP_PASSWORD');
        const smtpHost = Deno.env.get('IONOS_SMTP_HOST');
        const smtpPort = Deno.env.get('IONOS_SMTP_PORT') || '587';

        console.log('SMTP Config Check:', { 
            user: smtpUser, 
            host: smtpHost, 
            port: smtpPort,
            hasPassword: !!smtpPassword 
        });

        if (!smtpUser || !smtpPassword || !smtpHost) {
            return Response.json({ 
                error: 'SMTP Konfiguration fehlt',
                details: { hasUser: !!smtpUser, hasPassword: !!smtpPassword, hasHost: !!smtpHost }
            }, { status: 400 });
        }

        // Verwende Base44's eingebauten E-Mail-Service als Fallback
        try {
            await base44.integrations.Core.SendEmail({
                from_name: 'FahrschulPro',
                to: 'semih.b_1996@hotmail.com',
                subject: '🎉 Dein kostenloser Zugang zu FahrschulPro - Unbegrenzt!',
                body: `Hallo Semih,

Vielen Dank, dass du FahrschulPro nutzt!

Wir freuen uns, dir mitteilen zu können, dass du die Software ab sofort UNBEGRENZT und KOSTENLOS nutzen kannst! 🚗

Als geschätzter Nutzer hast du dauerhaft vollen Zugriff auf alle Funktionen:

✅ Schülerverwaltung - Alle Daten an einem Ort
✅ Kalender - Fahrstunden einfach planen  
✅ Ausbildungskarten - Fortschritt dokumentieren
✅ Geschäftsbilanz - Einnahmen & Ausgaben im Blick
✅ Lerninhalte - Manöver-Anleitungen für Schüler
✅ Monatsabrechnungen - Übersichtliche Abrechnungen

Du musst nichts weiter tun - dein kostenloser Zugang ist bereits aktiviert!

Bei Fragen sind wir jederzeit für dich da.

Mit freundlichen Grüssen
Dein FahrschulPro Team

Kontakt: support@fahrschulpro.ch`
            });

            console.log('E-Mail erfolgreich gesendet via Base44');
            return Response.json({ success: true, message: 'E-Mail gesendet an semih.b_1996@hotmail.com' });

        } catch (base44Error) {
            console.error('Base44 E-Mail Fehler:', base44Error);
            
            // Fallback: Direkter SMTP-Versand mit nodemailer
            const nodemailer = await import('npm:nodemailer@6.9.8');
            
            const transporter = nodemailer.default.createTransport({
                host: smtpHost,
                port: parseInt(smtpPort),
                secure: smtpPort === '465',
                auth: {
                    user: smtpUser,
                    pass: smtpPassword
                },
                tls: {
                    rejectUnauthorized: false
                }
            });

            const info = await transporter.sendMail({
                from: `"FahrschulPro" <${smtpUser}>`,
                to: 'semih.b_1996@hotmail.com',
                subject: '🎉 Dein kostenloser Zugang zu FahrschulPro - Unbegrenzt!',
                text: `Hallo Semih,

Vielen Dank, dass du FahrschulPro nutzt!

Wir freuen uns, dir mitteilen zu können, dass du die Software ab sofort UNBEGRENZT und KOSTENLOS nutzen kannst! 🚗

Als geschätzter Nutzer hast du dauerhaft vollen Zugriff auf alle Funktionen:

✅ Schülerverwaltung - Alle Daten an einem Ort
✅ Kalender - Fahrstunden einfach planen  
✅ Ausbildungskarten - Fortschritt dokumentieren
✅ Geschäftsbilanz - Einnahmen & Ausgaben im Blick
✅ Lerninhalte - Manöver-Anleitungen für Schüler
✅ Monatsabrechnungen - Übersichtliche Abrechnungen

Du musst nichts weiter tun - dein kostenloser Zugang ist bereits aktiviert!

Bei Fragen sind wir jederzeit für dich da.

Mit freundlichen Grüssen
Dein FahrschulPro Team

Kontakt: support@fahrschulpro.ch`
            });

            console.log('E-Mail gesendet via SMTP:', info.messageId);
            return Response.json({ success: true, message: 'E-Mail gesendet via SMTP', messageId: info.messageId });
        }

    } catch (error) {
        console.error('Fehler:', error);
        return Response.json({ 
            success: false, 
            error: error.message,
            stack: error.stack
        }, { status: 500 });
    }
});