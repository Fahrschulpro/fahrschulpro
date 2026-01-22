import React, { useState } from 'react';
import { X, Save, Upload, Building2, Mail, Phone, MapPin, CreditCard, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function AdminUserDetail({ user, onClose }) {
  const [formData, setFormData] = useState({
    firmenname: user.firmenname || '',
    adresse: user.adresse || '',
    plz: user.plz || '',
    ort: user.ort || '',
    firmen_email: user.firmen_email || '',
    firmen_telefon: user.firmen_telefon || '',
    bank_name: user.bank_name || '',
    iban: user.iban || '',
    bic: user.bic || '',
    kontoinhaber: user.kontoinhaber || '',
    logo_url: user.logo_url || ''
  });

  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      const response = await base44.functions.invoke('updateUserSettings', {
        user_id: user.id,
        data: data
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      toast.success('Einstellungen gespeichert');
      onClose();
    },
    onError: (error) => {
      toast.error('Fehler beim Speichern: ' + error.message);
    }
  });

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, logo_url: file_url });
      toast.success('Logo hochgeladen');
    } catch (error) {
      console.error('Upload Fehler:', error);
      toast.error('Fehler beim Hochladen');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 rounded-t-2xl">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Einstellungen bearbeiten</h2>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          <Button 
            variant="outline" 
            onClick={onClose}
            className="w-full"
          >
            ← Zurück zur Admin-Übersicht
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Firmendaten */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="w-5 h-5 text-slate-600" />
              <h3 className="text-lg font-semibold text-slate-900">Firmendaten</h3>
            </div>

            <div>
              <Label>Firmenname *</Label>
              <Input
                value={formData.firmenname}
                onChange={(e) => setFormData({ ...formData, firmenname: e.target.value })}
                placeholder="z.B. Fahrschule Zürich"
              />
            </div>

            <div>
              <Label>Adresse</Label>
              <Input
                value={formData.adresse}
                onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                placeholder="z.B. Bahnhofstrasse 10"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>PLZ</Label>
                <Input
                  value={formData.plz}
                  onChange={(e) => setFormData({ ...formData, plz: e.target.value })}
                  placeholder="8000"
                />
              </div>
              <div>
                <Label>Ort</Label>
                <Input
                  value={formData.ort}
                  onChange={(e) => setFormData({ ...formData, ort: e.target.value })}
                  placeholder="Zürich"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Firmen-E-Mail</Label>
                <Input
                  type="email"
                  value={formData.firmen_email}
                  onChange={(e) => setFormData({ ...formData, firmen_email: e.target.value })}
                  placeholder="info@fahrschule.ch"
                />
              </div>
              <div>
                <Label>Firmen-Telefon</Label>
                <Input
                  value={formData.firmen_telefon}
                  onChange={(e) => setFormData({ ...formData, firmen_telefon: e.target.value })}
                  placeholder="+41 44 123 45 67"
                />
              </div>
            </div>
          </div>

          {/* Logo */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <ImageIcon className="w-5 h-5 text-slate-600" />
              <h3 className="text-lg font-semibold text-slate-900">Firmenlogo</h3>
            </div>

            <div className="flex items-center gap-4">
              {formData.logo_url ? (
                <img
                  src={formData.logo_url}
                  alt="Logo"
                  className="w-24 h-24 object-contain rounded-lg border-2 border-slate-200"
                />
              ) : (
                <div className="w-24 h-24 bg-slate-100 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-300">
                  <ImageIcon className="w-8 h-8 text-slate-400" />
                </div>
              )}
              <div className="flex-1">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                  <Button type="button" variant="outline" disabled={uploading} asChild>
                    <span>
                      {uploading ? 'Hochladen...' : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Logo hochladen
                        </>
                      )}
                    </span>
                  </Button>
                </label>
                {formData.logo_url && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setFormData({ ...formData, logo_url: '' })}
                    className="ml-2 text-red-600 hover:text-red-700"
                  >
                    Entfernen
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Bankverbindung */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="w-5 h-5 text-slate-600" />
              <h3 className="text-lg font-semibold text-slate-900">Bankverbindung</h3>
            </div>

            <div>
              <Label>Bank</Label>
              <Input
                value={formData.bank_name}
                onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                placeholder="z.B. PostFinance, UBS, Credit Suisse"
              />
            </div>

            <div>
              <Label>IBAN</Label>
              <Input
                value={formData.iban}
                onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                placeholder="CH00 0000 0000 0000 0000 0"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>BIC / SWIFT</Label>
                <Input
                  value={formData.bic}
                  onChange={(e) => setFormData({ ...formData, bic: e.target.value })}
                  placeholder="POFICHBEXXX"
                />
              </div>
              <div>
                <Label>Kontoinhaber</Label>
                <Input
                  value={formData.kontoinhaber}
                  onChange={(e) => setFormData({ ...formData, kontoinhaber: e.target.value })}
                  placeholder="Max Mustermann"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Abbrechen
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? (
                'Speichern...'
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Speichern
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}