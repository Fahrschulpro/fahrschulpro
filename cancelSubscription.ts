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

        // Find customer by email
        const customers = await stripe.customers.list({ email: user.email, limit: 1 });
        const customer = customers.data[0];

        if (!customer) {
            return Response.json({ error: 'No subscription found' }, { status: 404 });
        }

        // Get active subscription
        const subscriptions = await stripe.subscriptions.list({
            customer: customer.id,
            status: 'active',
            limit: 1,
        });

        const subscription = subscriptions.data[0];

        if (!subscription) {
            // Check for trialing subscription
            const trialingSubscriptions = await stripe.subscriptions.list({
                customer: customer.id,
                status: 'trialing',
                limit: 1,
            });
            
            if (!trialingSubscriptions.data[0]) {
                return Response.json({ error: 'No active subscription found' }, { status: 404 });
            }
            
            // Cancel trialing subscription at period end
            await stripe.subscriptions.update(trialingSubscriptions.data[0].id, {
                cancel_at_period_end: true,
            });
            
            return Response.json({ success: true, message: 'Subscription will be cancelled at the end of the trial period' });
        }

        // Cancel subscription at period end
        await stripe.subscriptions.update(subscription.id, {
            cancel_at_period_end: true,
        });

        return Response.json({ success: true, message: 'Subscription will be cancelled at the end of the billing period' });
    } catch (error) {
        console.error('Stripe error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});