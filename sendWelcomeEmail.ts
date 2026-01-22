import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { to, name } = await req.json();

        if (!to) {
            return Response.json({ error: 'E-Mail-Adresse erforderlich' }, { status: 400 });
        }

        const anrede = name ? `Guten Tag ${name}` : 'Guten Tag';

        await base44.asServiceRole.integrations.Core.SendEmail({
            from_name: 'FahrschulPro Support',
            to: to,
            subject: 'Willkommen bei FahrschulPro - Ihr kostenloser Zugang',
            body: `${anrede},

Ich habe für Sie einen dauerhaft kostenlosen Zugang zur FahrschulPro Fahrlehrer-Software eingerichtet.

Sie können sich ab sofort anmelden und alle Funktionen uneingeschränkt nutzen:
- Schülerverwaltung
- Kalender & Terminplanung
- Ausbildungskarten
- Geschäftsbilanz
- und vieles mehr

Bei Fragen stehe ich Ihnen gerne zur Verfügung.

Mit freundlichen Grüssen
FahrschulPro Team

Kontakt: support@fahrschulpro.ch`
        });

        return Response.json({ success: true, message: `E-Mail gesendet an ${to}` });
    } catch (error) {
        console.error('Email error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});