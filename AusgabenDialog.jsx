import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, Loader2, Camera, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AusgabenDialog({ onClose }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    betrag: '',
    datum: format(new Date(), 'yyyy-MM-dd'),
    firma: '',
    kategorie: 'sonstiges',
    beschreibung: '',
    beleg_foto: ''
  });
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Ausgabe.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ausgaben'] });
      toast.success('Ausgabe erfasst');
      onClose();
    }
  });

  const handleFileUpload = async (file) => {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData(prev => ({ ...prev, beleg_foto: file_url }));
      
      // Daten aus Beleg extrahieren
      setExtracting(true);
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: file_url,
        json_schema: {
          type: "object",
          properties: {
            betrag: { type: "number", description: "Gesamtbetrag/Total der Rechnung oder Quittung" },
            firma: { type: "string", description: "Name des Geschäfts, der Firma oder Tankstelle" },
            datum: { type: "string", description: "Datum der Rechnung im Format YYYY-MM-DD" },
            kategorie: { 
              type: "string", 
              enum: ["tanken", "versicherung", "reparatur", "material", "miete", "elektro_hybrid", "sonstiges"],
              description: "Kategorie basierend auf dem Inhalt (Tankstelle=tanken, Ladestation/Strom=elektro_hybrid, etc.)" 
            }
          }
        }
      });

      if (result.status === 'success' && result.output) {
        const extracted = result.output;
        const updates = {};
        
        if (extracted.betrag && !formData.betrag) {
          updates.betrag = extracted.betrag;
        }
        if (extracted.firma && !formData.firma) {
          updates.firma = extracted.firma;
        }
        if (extracted.datum) {
          updates.datum = extracted.datum;
        }
        if (extracted.kategorie) {
          updates.kategorie = extracted.kategorie;
        }

        if (Object.keys(updates).length > 0) {
          setFormData(prev => ({ ...prev, ...updates }));
          toast.success('Daten aus Beleg extrahiert');
        }
      }
    } catch (error) {
      console.error('Upload/Extraktion fehlgeschlagen:', error);
      toast.error('Fehler beim Verarbeiten des Belegs');
    } finally {
      setUploading(false);
      setExtracting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      betrag: parseFloat(formData.betrag) || 0
    });
  };

  const kategorieLabels = {
    tanken: 'Tanken',
    versicherung: 'Versicherung',
    reparatur: 'Reparatur',
    material: 'Material',
    miete: 'Miete',
    elektro_hybrid: 'Elektro/Hybrid',
    sonstiges: 'Sonstiges'
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
        <div className="border-b border-slate-200 p-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Ausgabe erfassen</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Beleg Upload */}
          <div className="space-y-2">
            <Label>Beleg fotografieren/hochladen</Label>
            <div className="flex gap-2">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
                disabled={uploading || extracting}
                className="hidden"
                id="ausgabe-camera"
              />
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
                disabled={uploading || extracting}
                className="hidden"
                id="ausgabe-gallery"
              />
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => document.getElementById('ausgabe-camera').click()}
                disabled={uploading || extracting}
              >
                <Camera className="w-4 h-4 mr-2" />
                Kamera
              </Button>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => document.getElementById('ausgabe-gallery').click()}
                disabled={uploading || extracting}
              >
                <FolderOpen className="w-4 h-4 mr-2" />
                Dateien
              </Button>
            </div>
            {(uploading || extracting) && (
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <Loader2 className="w-4 h-4 animate-spin" />
                {extracting ? 'Daten werden extrahiert...' : 'Hochladen...'}
              </div>
            )}
            {formData.beleg_foto && !uploading && (
              <img src={formData.beleg_foto} alt="Beleg" className="max-h-32 rounded-lg border" />
            )}
            <p className="text-xs text-slate-400">Daten werden automatisch aus dem Beleg erkannt</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Betrag (CHF) *</Label>
              <Input
                type="number"
                step="0.01"
                required
                value={formData.betrag}
                onChange={(e) => setFormData({ ...formData, betrag: e.target.value })}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label>Datum *</Label>
              <Input
                type="date"
                required
                value={formData.datum}
                onChange={(e) => setFormData({ ...formData, datum: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Firma/Lieferant</Label>
            <Input
              value={formData.firma}
              onChange={(e) => setFormData({ ...formData, firma: e.target.value })}
              placeholder="z.B. Shell, Migros, etc."
            />
          </div>

          <div className="space-y-2">
            <Label>Kategorie</Label>
            <Select value={formData.kategorie} onValueChange={(v) => setFormData({ ...formData, kategorie: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(kategorieLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Beschreibung</Label>
            <Textarea
              value={formData.beschreibung}
              onChange={(e) => setFormData({ ...formData, beschreibung: e.target.value })}
              placeholder="Optionale Notizen..."
              rows={2}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Abbrechen
            </Button>
            <Button type="submit" className="flex-1 bg-red-600 hover:bg-red-700" disabled={createMutation.isPending}>
              Ausgabe speichern
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}