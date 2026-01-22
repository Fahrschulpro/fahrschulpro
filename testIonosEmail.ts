import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { SMTPClient } from 'npm:emailjs@4.0.3';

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
        const smtpPort = Deno.env.get('IONOS_SMTP_PORT');

        console.log('SMTP Config:', { smtpUser, smtpHost, smtpPort, hasPassword: !!smtpPassword });

        if (!smtpUser || !smtpPassword || !smtpHost) {
            return Response.json({ 
                error: 'SMTP Konfiguration fehlt',
                details: {
                    hasUser: !!smtpUser,
                    hasPassword: !!smtpPassword,
                    hasHost: !!smtpHost,
                    hasPort: !!smtpPort
                }
            }, { status: 400 });
        }

        const client = new SMTPClient({
            user: smtpUser,
            password: smtpPassword,
            host: smtpHost,
            port: parseInt(smtpPort || '587'),
            tls: true
        });

        const message = await client.sendAsync({
            from: `support@fahrschulpro.ch <${smtpUser}>`,
            to: 'bozoglu.s1@hotmail.com',
            subject: 'Test E-Mail von FahrschulPro',
            text: `Hallo Semih,

Dies ist eine Test-E-Mail von FahrschulPro.

Der E-Mail-Versand über support@fahrschulpro.ch funktioniert!

Mit freundlichen Grüssen
FahrschulPro`
        });

        return Response.json({ success: true, message: 'Test-E-Mail gesendet an bozoglu.s1@hotmail.com' });
    } catch (error) {
        console.error('SMTP Error:', error);
        return Response.json({ 
            success: false, 
            error: error.message,
            details: error.toString()
        }, { status: 500 });
    }
});