import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { SMTPClient } from 'npm:emailjs@4.0.3';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { to, subject, body, from_name } = await req.json();

        if (!to || !subject || !body) {
            return Response.json({ error: 'to, subject und body sind erforderlich' }, { status: 400 });
        }

        const client = new SMTPClient({
            user: Deno.env.get('IONOS_SMTP_USER'),
            password: Deno.env.get('IONOS_SMTP_PASSWORD'),
            host: Deno.env.get('IONOS_SMTP_HOST'),
            port: parseInt(Deno.env.get('IONOS_SMTP_PORT') || '587'),
            tls: true
        });

        const message = await client.sendAsync({
            from: `${from_name || 'FahrschulPro'} <${Deno.env.get('IONOS_SMTP_USER')}>`,
            to: to,
            subject: subject,
            text: body
        });

        return Response.json({ success: true, message: 'E-Mail gesendet' });
    } catch (error) {
        console.error('SMTP Error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});