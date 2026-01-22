import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { to, subject, body } = await req.json();

        await base44.integrations.Core.SendEmail({
            from_name: 'FahrschulPro Support',
            to: to,
            subject: subject,
            body: body + '\n\nKontakt: support@fahrschulpro.ch'
        });

        return Response.json({ success: true, message: 'E-Mail gesendet' });
    } catch (error) {
        console.error('Email error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});