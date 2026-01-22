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

        // Get or create the product and price
        const products = await stripe.products.list({ limit: 1, active: true });
        let product = products.data.find(p => p.name === 'FahrschulPro Starter');
        
        if (!product) {
            product = await stripe.products.create({
                name: 'FahrschulPro Starter',
                description: 'Einsteiger-Paket für Fahrlehrer - Schülerverwaltung, Kalender, Ausbildungskarten und mehr',
            });
        }

        // Check if price exists for this product
        const prices = await stripe.prices.list({ product: product.id, active: true });
        let price = prices.data.find(p => p.recurring?.interval === 'month' && p.unit_amount === 1490);

        if (!price) {
            price = await stripe.prices.create({
                product: product.id,
                unit_amount: 1490, // CHF 14.90 in cents
                currency: 'chf',
                recurring: {
                    interval: 'month',
                },
            });
        }

        // Check if customer already exists
        const customers = await stripe.customers.list({ email: user.email, limit: 1 });
        let customer = customers.data[0];

        if (!customer) {
            customer = await stripe.customers.create({
                email: user.email,
                name: user.full_name,
                metadata: {
                    user_id: user.id
                }
            });
        }

        // Create checkout session WITHOUT trial - user pays immediately after trial expires
        // Trial is tracked separately via registration date
        const session = await stripe.checkout.sessions.create({
            customer: customer.id,
            payment_method_types: ['card'],
            line_items: [
                {
                    price: price.id,
                    quantity: 1,
                },
            ],
            mode: 'subscription',
            success_url: `${req.headers.get('origin')}/Dashboard?subscription=success`,
            cancel_url: `${req.headers.get('origin')}/Dashboard?subscription=cancelled`,
            allow_promotion_codes: true,
        });

        return Response.json({ url: session.url });
    } catch (error) {
        console.error('Stripe error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});