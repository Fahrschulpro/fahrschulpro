import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Plus, FileText, Download, MessageCircle, Loader2, CheckCircle, XCircle, Clock, Edit2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import RechnungDialog from './RechnungDialog';

const aboLabels = {
  '5er_abo_aktion': '5er Abo (Aktion)',
  '5er_abo_normal': '5er Abo',
  '10er_abo': '10er Abo',
  '15er_abo': '15er Abo',
  '20er_abo': '20er Abo',
  'einzellektion': 'Einzellektion',
  'doppellektion': 'Doppellektion',
  'pruefung': 'Prüfungsfahrt',
  'sonstiges': 'Sonstiges'
};

const statusConfig = {
  offen: { label: 'Offen', color: 'bg-amber-100 text-amber-700', icon: Clock },
  bezahlt: { label: 'Bezahlt', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  storniert: { label: 'Storniert', color: 'bg-red-100 text-red-700', icon: XCircle }
};

export default function RechnungenSection({ student }) {
  const [showDialog, setShowDialog] = useState(false);
  const [editingRechnung, setEditingRechnung] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const queryClient = useQueryClient();

  const { data: rechnungen = [], isLoading } = useQuery({
    queryKey: ['rechnungen', student.id],
    queryFn: () => base44.entities.Rechnung.filter({ student_id: student.id }),
  });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Rechnung.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rechnungen', student.id] });
      setShowDialog(false);
      setEditingRechnung(null);
      toast.success('Rechnung erstellt');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Rechnung.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rechnungen', student.id] });
      setShowDialog(false);
      setEditingRechnung(null);
      toast.success('Rechnung aktualisiert');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Rechnung.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rechnungen', student.id] });
      toast.success('Rechnung gelöscht');
    }
  });

  const handleDownloadPdf = async (rechnung) => {
    setDownloadingId(rechnung.id);
    try {
      const response = await base44.functions.invoke('generateRechnungPdf', {
        rechnung,
        student,
        fahrlehrer: {
          firmenname: user?.firmenname,
          adresse: user?.adresse,
          plz: user?.plz,
          ort: user?.ort,
          email: user?.firmen_email || user?.email,
          telefon: user?.firmen_telefon,
          bank_name: user?.bank_name,
          iban: user?.iban,
          bic: user?.bic,
          kontoinhaber: user?.kontoinhaber,
          logo_url: user?.logo_url
        }
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Rechnung_${rechnung.rechnungsnummer || rechnung.id}_${student.vorname}_${student.nachname}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('PDF heruntergeladen');
    } catch (error) {
      console.error('PDF Fehler:', error);
      toast.error('Fehler beim Erstellen des PDFs');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleWhatsApp = (rechnung) => {
    if (!student.telefon) {
      toast.error('Keine Telefonnummer hinterlegt');
      return;
    }

    const phone = student.telefon.replace(/[^0-9]/g, '');
    const formattedPhone = phone.startsWith('0') ? '41' + phone.substring(1) : phone;
    
    const message = `Hallo ${student.vorname},

hier ist deine Rechnung Nr. ${rechnung.rechnungsnummer || rechnung.id}:

Leistung: ${aboLabels[rechnung.abo_typ] || rechnung.beschreibung || 'Fahrausbildung'}
Betrag: CHF ${rechnung.betrag?.toFixed(2)}
Fällig bis: ${rechnung.faellig_datum ? format(new Date(rechnung.faellig_datum), 'dd.MM.yyyy') : '-'}

Bankverbindung:
${user?.bank_name || 'Bank'}
IBAN: ${user?.iban || '-'}
${user?.kontoinhaber ? `Kontoinhaber: ${user.kontoinhaber}` : ''}

Vielen Dank!
${user?.firmenname || 'Deine Fahrschule'}`;

    const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleCreate = async (data) => {
    // Hole alle Rechnungen des aktuellen Benutzers
    const alleRechnungen = await base44.entities.Rechnung.filter({ created_by: user.email });
    
    // Finde die höchste bestehende Rechnungsnummer
    let naechsteNummer = 1301;
    if (alleRechnungen.length > 0) {
      const nummern = alleRechnungen
        .map(r => {
          const match = r.rechnungsnummer?.match(/^(\d{4})$/);
          return match ? parseInt(match[1], 10) : 0;
        })
        .filter(n => n >= 1301);
      
      if (nummern.length > 0) {
        naechsteNummer = Math.max(...nummern) + 1;
      }
    }
    
    createMutation.mutate({
      ...data,
      student_id: student.id,
      rechnungsnummer: naechsteNummer.toString()
    });
  };

  const handleEdit = (rechnung) => {
    setEditingRechnung(rechnung);
    setShowDialog(true);
  };

  const handleSave = (data) => {
    if (editingRechnung) {
      updateMutation.mutate({ id: editingRechnung.id, data });
    } else {
      handleCreate(data);
    }
  };

  const handleDelete = (rechnung) => {
    if (window.confirm(`Rechnung ${rechnung.rechnungsnummer || rechnung.id} wirklich löschen?`)) {
      deleteMutation.mutate(rechnung.id);
    }
  };

  const createZahlungMutation = useMutation({
    mutationFn: (data) => base44.entities.Zahlung.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['zahlungen', student.id] });
    }
  });

  const deleteZahlungMutation = useMutation({
    mutationFn: (id) => base44.entities.Zahlung.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['zahlungen', student.id] });
    }
  });

  const { data: zahlungen = [] } = useQuery({
    queryKey: ['zahlungen', student.id],
    queryFn: () => base44.entities.Zahlung.filter({ student_id: student.id }),
  });

  const toggleStatus = async (rechnung) => {
    const newStatus = rechnung.status === 'offen' ? 'bezahlt' : 'offen';
    
    if (newStatus === 'bezahlt') {
      // Zahlung automatisch erstellen
      const beschreibung = `Rechnung ${rechnung.rechnungsnummer || rechnung.id} - ${aboLabels[rechnung.abo_typ] || rechnung.beschreibung || 'Fahrausbildung'}`;
      await createZahlungMutation.mutateAsync({
        student_id: student.id,
        betrag: rechnung.betrag,
        datum: format(new Date(), 'yyyy-MM-dd'),
        typ: 'ueberweisung',
        beschreibung,
        rechnung_id: rechnung.id
      });
      toast.success('Zahlung wurde automatisch erfasst');
    } else {
      // Wenn auf "offen" zurückgesetzt, zugehörige Zahlung löschen
      const zugehoerigeZahlung = zahlungen.find(z => z.rechnung_id === rechnung.id);
      if (zugehoerigeZahlung) {
        await deleteZahlungMutation.mutateAsync(zugehoerigeZahlung.id);
        toast.info('Zugehörige Zahlung wurde entfernt');
      }
    }
    
    updateMutation.mutate({ id: rechnung.id, data: { status: newStatus } });
    
    // Saldo aktualisieren
    try {
      await base44.functions.invoke('updateStudentSaldo', { student_id: student.id });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    } catch (error) {
      console.error('Saldo-Update Fehler:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Rechnungen</h3>
        <Button onClick={() => setShowDialog(true)} size="sm" className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-1" />
          Neue Rechnung
        </Button>
      </div>

      {!user?.iban && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          <strong>Hinweis:</strong> Bitte hinterlege deine Bankverbindung in den Einstellungen, um QR-Rechnungen zu erstellen.
        </div>
      )}



      {rechnungen.length === 0 ? (
        <div className="text-center py-8 text-slate-400">
          <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Noch keine Rechnungen erstellt</p>
        </div>
      ) : (
        <div className="space-y-3">
          {rechnungen.sort((a, b) => new Date(b.datum) - new Date(a.datum)).map((rechnung) => {
            const StatusIcon = statusConfig[rechnung.status || 'offen']?.icon || Clock;
            return (
              <div
                key={rechnung.id}
                className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-slate-900">
                        {rechnung.rechnungsnummer || `#${rechnung.id.slice(-6)}`}
                      </span>
                      <Badge className={statusConfig[rechnung.status || 'offen']?.color}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {statusConfig[rechnung.status || 'offen']?.label}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">
                      {aboLabels[rechnung.abo_typ] || rechnung.beschreibung || 'Fahrausbildung'}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                      <span>Datum: {format(new Date(rechnung.datum), 'dd.MM.yyyy')}</span>
                      {rechnung.faellig_datum && (
                        <span>Fällig: {format(new Date(rechnung.faellig_datum), 'dd.MM.yyyy')}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-slate-900">
                      CHF {rechnung.betrag?.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 flex-wrap">
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => toggleStatus(rechnung)}
                                        className="text-xs"
                                      >
                                        {rechnung.status === 'offen' ? 'Als bezahlt markieren' : 'Als offen markieren'}
                                      </Button>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleEdit(rechnung)}
                                        className="text-xs"
                                      >
                                        <Edit2 className="w-3 h-3 mr-1" />
                                        Bearbeiten
                                      </Button>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleDownloadPdf(rechnung)}
                                        disabled={downloadingId === rechnung.id}
                                        className="text-xs"
                                      >
                                        {downloadingId === rechnung.id ? (
                                          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                        ) : (
                                          <Download className="w-3 h-3 mr-1" />
                                        )}
                                        PDF
                                      </Button>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleWhatsApp(rechnung)}
                                        className="text-xs text-green-600 hover:text-green-700"
                                      >
                                        <MessageCircle className="w-3 h-3 mr-1" />
                                        WhatsApp
                                      </Button>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleDelete(rechnung)}
                                        className="text-xs text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="w-3 h-3 mr-1" />
                                        Löschen
                                      </Button>
                                    </div>
              </div>
            );
          })}
        </div>
      )}

      {showDialog && (
        <RechnungDialog
          student={student}
          rechnung={editingRechnung}
          onClose={() => {
            setShowDialog(false);
            setEditingRechnung(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}