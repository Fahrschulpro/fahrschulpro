import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Building2, Save, Loader2, Phone, 
  Image as ImageIcon, CheckCircle, CreditCard, AlertTriangle, Landmark, Camera, ScanLine
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function Einstellungen() {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    firmenname: '',
    adresse: '',
    plz: '',
    ort: '',
    email: '',
    telefon: '',
    logo_url: '',
    bank_name: '',
    iban: '',
    bic: '',
    kontoinhaber: '',
    bank_adresse: '',
    bank_plz: '',
    bank_ort: ''
  });
  const [cancelling, setCancelling] = useState(false);
  const [scanningCard, setScanningCard] = useState(false);

  const { data: user, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: subscription, isLoading: loadingSubscription, refetch: refetchSubscription } = useQuery({
    queryKey: ['subscription'],
    queryFn: async () => {
      const response = await base44.functions.invoke('getSubscriptionStatus', {});
      return response.data;
    }
  });



  const handleCancelSubscription = async () => {
    if (!confirm('Möchtest du dein Abo wirklich kündigen? Du kannst die App bis zum Ende der Laufzeit weiter nutzen.')) {
      return;
    }
    setCancelling(true);
    try {
      await base44.functions.invoke('cancelSubscription', {});
      refetchSubscription();
      alert('Dein Abo wurde gekündigt. Du kannst die App bis zum Ende der Laufzeit weiter nutzen.');
    } catch (error) {
      alert('Fehler beim Kündigen: ' + error.message);
    } finally {
      setCancelling(false);
    }
  };

  useEffect(() => {
    if (user) {
      setFormData({
        firmenname: user.firmenname || '',
        adresse: user.adresse || '',
        plz: user.plz || '',
        ort: user.ort || '',
        email: user.firmen_email || user.email || '',
        telefon: user.firmen_telefon || '',
        logo_url: user.logo_url || '',
        bank_name: user.bank_name || '',
        iban: user.iban || '',
        bic: user.bic || '',
        kontoinhaber: user.kontoinhaber || '',
        bank_adresse: user.bank_adresse || '',
        bank_plz: user.bank_plz || '',
        bank_ort: user.bank_ort || ''
      });
    }
  }, [user]);

  const handleLogoUpload = async (file) => {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, logo_url: file_url });
    } catch (error) {
      alert('Fehler beim Hochladen: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleBankCardScan = async (file) => {
    setScanningCard(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: file_url,
        json_schema: {
          type: "object",
          properties: {
            bank_name: { type: "string", description: "Name der Bank" },
            iban: { type: "string", description: "IBAN Nummer" },
            bic: { type: "string", description: "BIC/SWIFT Code" },
            kontoinhaber: { type: "string", description: "Name des Kontoinhabers" },
            bank_adresse: { type: "string", description: "Adresse der Bank (Strasse und Hausnummer)" },
            bank_plz: { type: "string", description: "Postleitzahl der Bank" },
            bank_ort: { type: "string", description: "Ort der Bank" }
          }
        }
      });

      if (result.status === 'success' && result.output) {
        setFormData(prev => ({
          ...prev,
          bank_name: result.output.bank_name || prev.bank_name,
          iban: result.output.iban || prev.iban,
          bic: result.output.bic || prev.bic,
          kontoinhaber: result.output.kontoinhaber || prev.kontoinhaber,
          bank_adresse: result.output.bank_adresse || prev.bank_adresse,
          bank_plz: result.output.bank_plz || prev.bank_plz,
          bank_ort: result.output.bank_ort || prev.bank_ort
        }));
        toast.success('Bankdaten erfolgreich erkannt!');
      } else {
        toast.error('Konnte keine Bankdaten erkennen. Bitte manuell eingeben.');
      }
    } catch (error) {
      toast.error('Fehler beim Scannen: ' + error.message);
    } finally {
      setScanningCard(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({
        firmenname: formData.firmenname,
        adresse: formData.adresse,
        plz: formData.plz,
        ort: formData.ort,
        firmen_email: formData.email,
        firmen_telefon: formData.telefon,
        logo_url: formData.logo_url,
        bank_name: formData.bank_name,
        iban: formData.iban,
        bic: formData.bic,
        kontoinhaber: formData.kontoinhaber,
        bank_adresse: formData.bank_adresse,
        bank_plz: formData.bank_plz,
        bank_ort: formData.bank_ort
      });
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      alert('Fehler beim Speichern: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Einstellungen</h1>
          <p className="text-slate-500">Firmendaten und Konfiguration</p>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving}
          className={`${saved ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          {saving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : saved ? (
            <CheckCircle className="w-4 h-4 mr-2" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          {saved ? 'Gespeichert!' : 'Speichern'}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Firmendaten */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Firmendaten</h2>
          </div>

          <div className="space-y-4">
            <div>
              <Label>Firmenname *</Label>
              <Input
                placeholder="Fahrschule Muster"
                value={formData.firmenname}
                onChange={(e) => setFormData({ ...formData, firmenname: e.target.value })}
              />
            </div>

            <div>
              <Label>Adresse</Label>
              <Input
                placeholder="Musterstrasse 123"
                value={formData.adresse}
                onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>PLZ</Label>
                <Input
                  placeholder="8000"
                  value={formData.plz}
                  onChange={(e) => setFormData({ ...formData, plz: e.target.value })}
                />
              </div>
              <div>
                <Label>Ort</Label>
                <Input
                  placeholder="Zürich"
                  value={formData.ort}
                  onChange={(e) => setFormData({ ...formData, ort: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Logo */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <ImageIcon className="w-5 h-5 text-purple-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Firmenlogo</h2>
          </div>

          <div className="space-y-4">
            {formData.logo_url ? (
              <div className="relative">
                <img
                  src={formData.logo_url}
                  alt="Firmenlogo"
                  className="w-full h-48 object-contain bg-slate-50 rounded-xl border border-slate-200"
                />
                <button
                  onClick={() => setFormData({ ...formData, logo_url: '' })}
                  className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600"
                >
                  Entfernen
                </button>
              </div>
            ) : (
              <div className="w-full h-48 bg-slate-50 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center">
                <ImageIcon className="w-12 h-12 text-slate-300 mb-2" />
                <p className="text-slate-400 text-sm">Kein Logo hochgeladen</p>
              </div>
            )}

            <div>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleLogoUpload(file);
                }}
                disabled={uploading}
              />
              {uploading && (
                <div className="flex items-center gap-2 mt-2 text-blue-600 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Hochladen...</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Kontaktdaten */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <Phone className="w-5 h-5 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Kontaktdaten</h2>
          </div>

          <div className="space-y-4">
            <div>
              <Label>E-Mail Adresse</Label>
              <Input
                type="email"
                placeholder="info@fahrschule-muster.ch"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <p className="text-xs text-slate-500 mt-1">
                Diese E-Mail wird als Absender für Benachrichtigungen verwendet
              </p>
            </div>

            <div>
              <Label>Telefonnummer</Label>
              <Input
                placeholder="+41 44 123 45 67"
                value={formData.telefon}
                onChange={(e) => setFormData({ ...formData, telefon: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Bankverbindung */}
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <Landmark className="w-5 h-5 text-emerald-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Bankverbindung</h2>
                </div>
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleBankCardScan(file);
                    }}
                    disabled={scanningCard}
                  />
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed transition-all ${
                    scanningCard 
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-600' 
                      : 'border-slate-300 hover:border-emerald-400 hover:bg-emerald-50 text-slate-600 hover:text-emerald-600'
                  }`}>
                    {scanningCard ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm font-medium">Wird erkannt...</span>
                      </>
                    ) : (
                      <>
                        <Camera className="w-4 h-4" />
                        <span className="text-sm font-medium">Karte scannen</span>
                      </>
                    )}
                  </div>
                </label>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>Bank Name</Label>
                  <Input
                    placeholder="z.B. UBS, Credit Suisse, Raiffeisen"
                    value={formData.bank_name}
                    onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                  />
                </div>

                <div>
                  <Label>IBAN *</Label>
                  <Input
                    placeholder="CH93 0076 2011 6238 5295 7"
                    value={formData.iban}
                    onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Wird für QR-Rechnungen benötigt
                  </p>
                </div>

                <div>
                  <Label>BIC/SWIFT (optional)</Label>
                  <Input
                    placeholder="UBSWCHZH80A"
                    value={formData.bic}
                    onChange={(e) => setFormData({ ...formData, bic: e.target.value })}
                  />
                </div>

                <div>
                  <Label>Kontoinhaber</Label>
                  <Input
                    placeholder="Name des Kontoinhabers"
                    value={formData.kontoinhaber}
                    onChange={(e) => setFormData({ ...formData, kontoinhaber: e.target.value })}
                  />
                </div>

                <div>
                  <Label>Adresse (Kontoinhaber)</Label>
                  <Input
                    placeholder="Musterstrasse 123"
                    value={formData.bank_adresse}
                    onChange={(e) => setFormData({ ...formData, bank_adresse: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>PLZ</Label>
                    <Input
                      placeholder="8000"
                      value={formData.bank_plz}
                      onChange={(e) => setFormData({ ...formData, bank_plz: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Ort</Label>
                    <Input
                      placeholder="Zürich"
                      value={formData.bank_ort}
                      onChange={(e) => setFormData({ ...formData, bank_ort: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>

      </div>

      {/* Abo-Verwaltung */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Abo-Verwaltung</h2>
        </div>

        {loadingSubscription ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Lade Abo-Status...</span>
          </div>
        ) : subscription?.hasSubscription ? (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-green-700 font-semibold mb-2">
                <CheckCircle className="w-5 h-5" />
                <span>
                  {subscription.status === 'trialing' ? 'Testphase aktiv' : 'Abo aktiv'}
                </span>
              </div>
              <p className="text-sm text-green-600">
                {subscription.status === 'trialing' && subscription.trialEnd
                  ? `Testphase endet am ${format(new Date(subscription.trialEnd), 'dd. MMMM yyyy', { locale: de })}`
                  : subscription.currentPeriodEnd
                    ? `Nächste Zahlung am ${format(new Date(subscription.currentPeriodEnd), 'dd. MMMM yyyy', { locale: de })}`
                    : 'Abo aktiv'
                }
              </p>
              {subscription.cancelAtPeriodEnd && (
                <p className="text-sm text-amber-600 mt-2 font-medium">
                  ⚠️ Dein Abo wird zum Ende der Laufzeit gekündigt.
                </p>
              )}
            </div>

            {!subscription.cancelAtPeriodEnd && (
              <Button
                variant="outline"
                onClick={handleCancelSubscription}
                disabled={cancelling}
                className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                {cancelling ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Wird gekündigt...
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Mein Abo kündigen
                  </>
                )}
              </Button>
            )}
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-slate-600">Kein aktives Abo vorhanden.</p>
          </div>
        )}
      </div>
    </div>
  );
}