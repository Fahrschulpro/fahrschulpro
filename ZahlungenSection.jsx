import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, ChevronLeft, ChevronRight, X, Edit2, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const zahlungsTypLabels = {
  ueberweisung: 'Überweisung',
  twint: 'TWINT',
  bar: 'Bar',
  korrektur: 'Korrektur',
  gutschein: 'Gutschein'
};

export default function ZahlungenSection({ student, onBack }) {
  const [showForm, setShowForm] = useState(false);
  const [editingZahlung, setEditingZahlung] = useState(null);
  const [formData, setFormData] = useState({
    betrag: '',
    datum: format(new Date(), 'yyyy-MM-dd'),
    typ: 'ueberweisung',
    beschreibung: ''
  });
  const queryClient = useQueryClient();

  const { data: zahlungen = [] } = useQuery({
    queryKey: ['zahlungen', student.id],
    queryFn: () => base44.entities.Zahlung.filter({ student_id: student.id }, '-datum')
  });

  const createZahlungMutation = useMutation({
    mutationFn: (data) => base44.entities.Zahlung.create({
      ...data,
      student_id: student.id,
      betrag: parseFloat(data.betrag)
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['zahlungen', student.id] });
      setShowForm(false);
      setEditingZahlung(null);
      setFormData({ betrag: '', datum: format(new Date(), 'yyyy-MM-dd'), typ: 'ueberweisung', beschreibung: '' });
    }
  });

  const updateZahlungMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Zahlung.update(id, {
      ...data,
      betrag: parseFloat(data.betrag)
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['zahlungen', student.id] });
      setShowForm(false);
      setEditingZahlung(null);
      setFormData({ betrag: '', datum: format(new Date(), 'yyyy-MM-dd'), typ: 'ueberweisung', beschreibung: '' });
    }
  });

  const deleteZahlungMutation = useMutation({
    mutationFn: (id) => base44.entities.Zahlung.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['zahlungen', student.id] });
    }
  });

  const handleEdit = (zahlung) => {
    setEditingZahlung(zahlung);
    setFormData({
      betrag: zahlung.betrag.toString(),
      datum: zahlung.datum,
      typ: zahlung.typ,
      beschreibung: zahlung.beschreibung || ''
    });
    setShowForm(true);
  };

  const handleDelete = (zahlung) => {
    if (window.confirm(`Zahlung von CHF ${zahlung.betrag.toFixed(2)} wirklich löschen?`)) {
      deleteZahlungMutation.mutate(zahlung.id);
    }
  };

  const totalZahlungen = zahlungen.reduce((sum, z) => sum + (z.betrag || 0), 0);

  if (showForm) {
    return (
      <div className="bg-white min-h-[400px]">
        <div className="border-b border-slate-200 p-4">
          <h2 className="text-xl font-semibold text-slate-800">
            {editingZahlung ? 'Zahlung bearbeiten' : `Zahlung für ${student.vorname} ${student.nachname} hinzufügen`}
          </h2>
        </div>

        <div className="p-6 space-y-6">
          <h3 className="text-lg font-medium text-slate-700">Zahlungsinformationen</h3>
          
          <div className="space-y-4 max-w-md">
            <div className="grid grid-cols-[120px_1fr] items-center gap-4">
              <Label>Betrag *</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={formData.betrag}
                onChange={(e) => setFormData({ ...formData, betrag: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-[120px_1fr] items-center gap-4">
              <Label>Datum *</Label>
              <Input
                type="date"
                value={formData.datum}
                onChange={(e) => setFormData({ ...formData, datum: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-[120px_1fr] items-center gap-4">
              <Label>Zahlungstyp *</Label>
              <Select
                value={formData.typ}
                onValueChange={(value) => setFormData({ ...formData, typ: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ueberweisung">Überweisung</SelectItem>
                  <SelectItem value="twint">TWINT</SelectItem>
                  <SelectItem value="bar">Bar</SelectItem>
                  <SelectItem value="korrektur">Korrektur</SelectItem>
                  <SelectItem value="gutschein">Gutschein</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[120px_1fr] items-start gap-4">
              <Label className="mt-2">Beschreibung</Label>
              <Textarea
                placeholder="Optionale Beschreibung..."
                value={formData.beschreibung}
                onChange={(e) => setFormData({ ...formData, beschreibung: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6">
            <Button variant="outline" onClick={() => {
              setShowForm(false);
              setEditingZahlung(null);
              setFormData({ betrag: '', datum: format(new Date(), 'yyyy-MM-dd'), typ: 'ueberweisung', beschreibung: '' });
            }}>
              Abbrechen
            </Button>
            <Button 
              onClick={() => {
                if (editingZahlung) {
                  updateZahlungMutation.mutate({ id: editingZahlung.id, data: formData });
                } else {
                  createZahlungMutation.mutate(formData);
                }
              }}
              disabled={!formData.betrag || !formData.datum}
              className="bg-blue-600 hover:bg-blue-700"
            >
              ✓ Speichern
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-[400px]">
      <div className="border-b border-slate-200 p-4">
        <h2 className="text-xl font-semibold text-slate-800">
          Zahlungen von {student.vorname} {student.nachname}
        </h2>
      </div>

      <div className="p-4 space-y-4">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Zurück zum Schüler/zur Schülerin
        </button>

        <button 
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm"
        >
          <Plus className="w-4 h-4" />
          Zahlung eintragen
        </button>

        {/* Zahlungen Tabelle */}
        <div className="bg-cyan-50 rounded-lg overflow-hidden">
          <div className="bg-cyan-100 px-4 py-3">
            <h3 className="font-semibold text-slate-800">Zahlungen</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-cyan-200">
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Betrag</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Datum</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Typ</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Beschreibung</th>
                  <th className="text-right px-4 py-3 text-sm font-semibold text-slate-700">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {zahlungen.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-4 py-6 text-center text-slate-400">
                      Keine Zahlungen vorhanden
                    </td>
                  </tr>
                ) : (
                  zahlungen.map((zahlung) => (
                    <tr key={zahlung.id} className="border-b border-cyan-100 hover:bg-cyan-50">
                      <td className="px-4 py-3 text-sm">CHF {zahlung.betrag?.toFixed(2)}</td>
                      <td className="px-4 py-3 text-sm">
                        {zahlung.datum ? format(new Date(zahlung.datum), 'dd.MM.yyyy') : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">{zahlungsTypLabels[zahlung.typ] || zahlung.typ}</td>
                      <td className="px-4 py-3 text-sm">{zahlung.beschreibung || '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            onClick={() => handleEdit(zahlung)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDelete(zahlung)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 flex items-center justify-between border-t border-cyan-200">
            <span className="text-sm text-slate-600">
              Zeige {zahlungen.length} von {zahlungen.length} Ergebnissen
            </span>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" disabled className="h-8 w-8">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" disabled className="h-8 w-8">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Vorauszahlungsrechnungshistorie */}
        <div className="bg-cyan-50 rounded-lg overflow-hidden">
          <div className="bg-cyan-100 px-4 py-3">
            <h3 className="font-semibold text-slate-800">Vorauszahlungsrechnungshistorie</h3>
          </div>
          <div className="px-4 py-6 text-center text-slate-400">
            Keine Einträge gefunden
          </div>
        </div>

        {/* Total */}
        <div className="bg-slate-100 rounded-lg p-4 flex justify-between items-center">
          <span className="font-semibold">Total Zahlungen</span>
          <span className="text-xl font-bold text-green-600">CHF {totalZahlungen.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}