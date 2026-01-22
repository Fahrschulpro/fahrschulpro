import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        await base44.asServiceRole.integrations.Core.SendEmail({
            from_name: 'FahrschulPro Support',
            to: 'bozoglu.s1@hotmail.com',
            subject: 'Test: Willkommen bei FahrschulPro',
            body: `Guten Tag,

Dies ist eine Test-E-Mail von FahrschulPro.

Der Absender wird als "FahrschulPro Support" angezeigt.

Mit freundlichen Grüssen
FahrschulPro Team

Kontakt: support@fahrschulpro.ch`
        });

        return Response.json({ success: true, message: 'E-Mail gesendet an bozoglu.s1@hotmail.com' });
    } catch (error) {
        console.error('Email error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});