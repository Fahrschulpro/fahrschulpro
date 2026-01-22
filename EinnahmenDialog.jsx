import React, { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, Upload, Loader2, Camera, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function EinnahmenDialog({ onClose }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    betrag: '',
    datum: format(new Date(), 'yyyy-MM-dd'),
    student_id: '',
    typ: 'ueberweisung',
    beschreibung: '',
    beleg_foto: ''
  });
  const [uploading, setUploading] = useState(false);

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Zahlung.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['zahlungen'] });
      toast.success('Einnahme erfasst');
      onClose();
    }
  });

  const handleFileUpload = async (file) => {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData(prev => ({ ...prev, beleg_foto: file_url }));
      toast.success('Beleg hochgeladen');
    } catch (error) {
      console.error('Upload fehlgeschlagen:', error);
      toast.error('Fehler beim Hochladen');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      betrag: parseFloat(formData.betrag) || 0
    });
  };

  const typLabels = {
    ueberweisung: 'Überweisung',
    twint: 'TWINT',
    bar: 'Bar',
    korrektur: 'Korrektur',
    gutschein: 'Gutschein'
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="border-b border-slate-200 p-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-green-700">Einnahme erfassen</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Beleg Upload */}
          <div className="space-y-2">
            <Label>Beleg (optional)</Label>
            <div className="flex gap-2">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
                disabled={uploading}
                className="hidden"
                id="einnahme-camera"
              />
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
                disabled={uploading}
                className="hidden"
                id="einnahme-gallery"
              />
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => document.getElementById('einnahme-camera').click()}
                disabled={uploading}
              >
                <Camera className="w-4 h-4 mr-2" />
                Kamera
              </Button>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => document.getElementById('einnahme-gallery').click()}
                disabled={uploading}
              >
                <FolderOpen className="w-4 h-4 mr-2" />
                Dateien
              </Button>
            </div>
            {uploading && (
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <Loader2 className="w-4 h-4 animate-spin" />
                Hochladen...
              </div>
            )}
            {formData.beleg_foto && !uploading && (
              <img src={formData.beleg_foto} alt="Beleg" className="max-h-32 rounded-lg border" />
            )}
          </div>

          <div className="space-y-2">
            <Label>Schüler *</Label>
            <Select value={formData.student_id} onValueChange={(v) => setFormData({ ...formData, student_id: v })} required>
              <SelectTrigger>
                <SelectValue placeholder="Schüler auswählen" />
              </SelectTrigger>
              <SelectContent>
                {students.map((student) => (
                  <SelectItem key={student.id} value={student.id}>
                    {student.vorname} {student.nachname}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
            <Label>Zahlungsart</Label>
            <Select value={formData.typ} onValueChange={(v) => setFormData({ ...formData, typ: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(typLabels).map(([key, label]) => (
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
              placeholder="z.B. 10er Abo, Einzellektion..."
              rows={2}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Abbrechen
            </Button>
            <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700" disabled={createMutation.isPending}>
              Einnahme speichern
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}