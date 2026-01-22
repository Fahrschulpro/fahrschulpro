import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Loader2 } from 'lucide-react';

export default function SubscriptionPaywall() {
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: subscription, isLoading: loadingSubscription } = useQuery({
    queryKey: ['subscription'],
    queryFn: async () => {
      const response = await base44.functions.invoke('getSubscriptionStatus', {});
      return response.data;
    }
  });

  // Kostenloser Zugang für bestimmte E-Mail
  if (user?.email === 'bozoglu.s1@hotmail.com') {
    return null;
  }

  const handleStartSubscription = async () => {
    setCheckoutLoading(true);
    try {
      const response = await base44.functions.invoke('createCheckout', {});
      if (response.data?.url) {
        window.location.href = response.data.url;
      }
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setCheckoutLoading(false);
    }
  };

  // Show paywall if no active subscription and trial expired
  if (!loadingSubscription && subscription && !subscription.hasSubscription) {
    return (
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Testphase abgelaufen</h2>
          <p className="text-slate-600 mb-6">
            Deine 30-tägige Testphase ist abgelaufen. Um FahrschulPro weiter zu nutzen, aktiviere bitte dein Abo.
          </p>
          <Button
            onClick={handleStartSubscription}
            disabled={checkoutLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
          >
            {checkoutLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Wird geladen...
              </>
            ) : (
              'Jetzt Abo aktivieren – CHF 14.90/Monat'
            )}
          </Button>
          <p className="text-xs text-slate-500 mt-4">Jederzeit kündbar</p>
        </div>
      </div>
    );
  }

  return null;
}