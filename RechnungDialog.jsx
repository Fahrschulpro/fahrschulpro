import React, { useState } from 'react';
import { format, addDays } from 'date-fns';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const aboOptions = [
  { value: '5er_abo_aktion', label: '5er Abo (Aktion)' },
  { value: '5er_abo_normal', label: '5er Abo' },
  { value: '10er_abo', label: '10er Abo' },
  { value: '15er_abo', label: '15er Abo' },
  { value: '20er_abo', label: '20er Abo' },
  { value: 'einzellektion', label: 'Einzellektion (45 Min)' },
  { value: 'doppellektion', label: 'Doppellektion (90 Min)' },
  { value: 'pruefung', label: 'Prüfungsfahrt' },
  { value: 'sonstiges', label: 'Sonstiges' }
];

export default function RechnungDialog({ student, rechnung, onClose, onSave }) {
  const [formData, setFormData] = useState({
    datum: rechnung?.datum || format(new Date(), 'yyyy-MM-dd'),
    faellig_datum: rechnung?.faellig_datum || format(addDays(new Date(), 30), 'yyyy-MM-dd'),
    abo_typ: rechnung?.abo_typ || '',
    beschreibung: rechnung?.beschreibung || '',
    betrag: rechnung?.betrag || ''
  });

  const isEditing = !!rechnung;

  const handleAboChange = (value) => {
    setFormData({
      ...formData,
      abo_typ: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.betrag) {
      return;
    }
    onSave({
      ...formData,
      betrag: parseFloat(formData.betrag)
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-900">
            {isEditing ? 'Rechnung bearbeiten' : 'Neue Rechnung'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="bg-slate-50 rounded-xl p-3">
            <p className="text-sm text-slate-500">Empfänger</p>
            <p className="font-semibold text-slate-900">
              {student.vorname} {student.nachname}
            </p>
            {student.adresse && (
              <p className="text-sm text-slate-600">
                {student.adresse}, {student.plz} {student.ort}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Rechnungsdatum</Label>
              <Input
                type="date"
                value={formData.datum}
                onChange={(e) => setFormData({ ...formData, datum: e.target.value })}
              />
            </div>
            <div>
              <Label>Fällig bis</Label>
              <Input
                type="date"
                value={formData.faellig_datum}
                onChange={(e) => setFormData({ ...formData, faellig_datum: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Label>Leistung / Abo</Label>
            <Select value={formData.abo_typ} onValueChange={handleAboChange}>
              <SelectTrigger>
                <SelectValue placeholder="Abo auswählen..." />
              </SelectTrigger>
              <SelectContent>
                {aboOptions.map((abo) => (
                  <SelectItem key={abo.value} value={abo.value}>
                    {abo.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Betrag (CHF) *</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={formData.betrag}
              onChange={(e) => setFormData({ ...formData, betrag: e.target.value })}
              className="text-xl font-bold"
            />
          </div>

          <div>
            <Label>Beschreibung (optional)</Label>
            <Textarea
              placeholder="Zusätzliche Informationen zur Rechnung..."
              value={formData.beschreibung}
              onChange={(e) => setFormData({ ...formData, beschreibung: e.target.value })}
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Abbrechen
            </Button>
            <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
              {isEditing ? 'Speichern' : 'Rechnung erstellen'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}