import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import Stripe from 'npm:stripe';

const stripe = new Stripe(Deno.env.get("STRIPE_API_KEY"));

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Owner und kostenlose Nutzer haben immer Zugriff
        const freeAccessEmails = [
            'semih.b_1996@hotmail.com',
            'g.sacid92@gmail.com'
        ];
        
        if (freeAccessEmails.includes(user.email)) {
            return Response.json({
                hasSubscription: true,
                status: 'owner_free',
                isOwner: true,
                trialEnd: null,
                inTrial: false
            });
        }

        // Berechne Trial-Ende basierend auf User-Erstelldatum (1 Monat kostenlos)
        const userCreatedDate = new Date(user.created_date);
        const trialEndDate = new Date(userCreatedDate);
        trialEndDate.setDate(trialEndDate.getDate() + 30); // 30 Tage Trial
        
        const now = new Date();
        const isInTrial = now < trialEndDate;
        const trialDaysLeft = Math.max(0, Math.ceil((trialEndDate - now) / (1000 * 60 * 60 * 24)));

        // Find customer by email - mit Timeout
        let customer = null;
        let fahrlehrerSubscription = null;
        
        try {
            const customers = await stripe.customers.list({ email: user.email, limit: 1 });
            customer = customers.data[0];

            if (customer) {
                // Get active subscriptions for Fahrlehrer product
                const subscriptions = await stripe.subscriptions.list({
                    customer: customer.id,
                    status: 'all',
                    limit: 10,
                });

                // Find Fahrlehrer subscription (CHF 14.90)
                fahrlehrerSubscription = subscriptions.data.find(sub => {
                    const item = sub.items.data[0];
                    return item && item.price.unit_amount === 1490 && item.price.recurring?.interval === 'month';
                });
            }
        } catch (stripeError) {
            console.error('Stripe API error:', stripeError);
            // Bei Stripe-Fehler: Erlaube Zugriff während Trial
            return Response.json({ 
                hasSubscription: isInTrial,
                status: isInTrial ? 'trial' : 'trial_expired',
                trialEnd: trialEndDate.toISOString(),
                trialDaysLeft: trialDaysLeft,
                inTrial: isInTrial,
                isOwner: false,
                stripeError: true
            });
        }

        if (!customer || !fahrlehrerSubscription) {
            // Kein Stripe-Kunde oder kein Abo - prüfe ob noch in Trial
            return Response.json({ 
                hasSubscription: isInTrial,
                status: isInTrial ? 'trial' : 'trial_expired',
                trialEnd: trialEndDate.toISOString(),
                trialDaysLeft: trialDaysLeft,
                inTrial: isInTrial,
                isOwner: false
            });
        }

        const hasActiveSubscription = ['active', 'trialing'].includes(fahrlehrerSubscription.status);

        return Response.json({
            hasSubscription: hasActiveSubscription || isInTrial,
            status: hasActiveSubscription ? fahrlehrerSubscription.status : (isInTrial ? 'trial' : 'trial_expired'),
            trialEnd: trialEndDate.toISOString(),
            trialDaysLeft: trialDaysLeft,
            inTrial: isInTrial && !hasActiveSubscription,
            currentPeriodEnd: new Date(fahrlehrerSubscription.current_period_end * 1000).toISOString(),
            cancelAtPeriodEnd: fahrlehrerSubscription.cancel_at_period_end,
            isOwner: false
        });
    } catch (error) {
        console.error('Stripe error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});