import React, { useState } from 'react';
import { X, Upload, Loader2, ZoomIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function StudentDialog({ student, onClose, onSave }) {
  const [formData, setFormData] = useState(student || {
    vorname: '',
    nachname: '',
    email: '',
    telefon: '',
    geburtsdatum: '',
    adresse: '',
    plz: '',
    ort: '',
    halter_nr: '',
    fuehrerscheinklasse: 'B',
    theorie_bestanden: false,
    anzahl_fahrstunden: 0,
    notizen: '',
    lernfahrausweis_foto: '',
    beleg_foto: '',
    abo_typ: '',
    verfuegbare_lektionen: 0,
    abo_preis: 0,
    abo_bezahlt: false,
    treffpunkt: '',
  });

  const [uploadingLernfahrausweis, setUploadingLernfahrausweis] = useState(false);
  const [uploadingBeleg, setUploadingBeleg] = useState(false);
  const [extractingData, setExtractingData] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const handleFileUpload = async (file, type) => {
    if (type === 'lernfahrausweis') {
      setUploadingLernfahrausweis(true);
    } else {
      setUploadingBeleg(true);
    }

    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      if (type === 'lernfahrausweis') {
        setFormData({ ...formData, lernfahrausweis_foto: file_url });
        // Daten aus dem Lernfahrausweis extrahieren
        extractDataFromLernfahrausweis(file_url);
      } else {
        setFormData({ ...formData, beleg_foto: file_url });
      }
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      if (type === 'lernfahrausweis') {
        setUploadingLernfahrausweis(false);
      } else {
        setUploadingBeleg(false);
      }
    }
  };

  const extractDataFromLernfahrausweis = async (fileUrl) => {
    setExtractingData(true);
    try {
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: fileUrl,
        json_schema: {
          type: "object",
          properties: {
            vorname: { type: "string", description: "Vorname der Person" },
            nachname: { type: "string", description: "Nachname/Familienname der Person" },
            geburtsdatum: { type: "string", description: "Geburtsdatum im Format YYYY-MM-DD" },
            adresse: { type: "string", description: "Strasse und Hausnummer" },
            plz: { type: "string", description: "Postleitzahl" },
            ort: { type: "string", description: "Wohnort" },
            halter_nr: { type: "string", description: "Halter-Nr. oder Ausweisnummer" }
          }
        }
      });

      if (result.status === 'success' && result.output) {
        const extracted = result.output;
        const updates = {};
        
        if (extracted.vorname && !formData.vorname) {
          updates.vorname = extracted.vorname;
        }
        if (extracted.nachname && !formData.nachname) {
          updates.nachname = extracted.nachname;
        }
        if (extracted.geburtsdatum && !formData.geburtsdatum) {
          // Datum formatieren falls nötig
          let datum = extracted.geburtsdatum;
          if (datum && !datum.includes('-')) {
            // Versuche verschiedene Formate zu parsen
            const parts = datum.split(/[.\/]/);
            if (parts.length === 3) {
              datum = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
            }
          }
          updates.geburtsdatum = datum;
        }
        if (extracted.adresse && !formData.adresse) {
          updates.adresse = extracted.adresse;
        }
        if (extracted.plz && !formData.plz) {
          updates.plz = extracted.plz;
        }
        if (extracted.ort && !formData.ort) {
          updates.ort = extracted.ort;
        }
        if (extracted.halter_nr && !formData.halter_nr) {
          updates.halter_nr = extracted.halter_nr;
        }
        // Treffpunkt aus Adresse zusammensetzen
        if (extracted.adresse || extracted.plz || extracted.ort) {
          const treffpunkt = [extracted.adresse, extracted.plz, extracted.ort].filter(Boolean).join(', ');
          if (treffpunkt && !formData.treffpunkt) {
            updates.treffpunkt = treffpunkt;
          }
        }

        if (Object.keys(updates).length > 0) {
          setFormData(prev => ({ ...prev, ...updates }));
          toast.success('Daten aus Lernfahrausweis übernommen');
        }
      }
    } catch (error) {
      console.error('Extraktion fehlgeschlagen:', error);
    } finally {
      setExtractingData(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {student ? 'Schüler bearbeiten' : 'Neuer Schüler'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Vorname *</Label>
              <Input
                required
                value={formData.vorname}
                onChange={(e) => setFormData({ ...formData, vorname: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Nachname *</Label>
              <Input
                required
                value={formData.nachname}
                onChange={(e) => setFormData({ ...formData, nachname: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>E-Mail</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Telefon</Label>
              <Input
                value={formData.telefon}
                onChange={(e) => setFormData({ ...formData, telefon: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Geburtsdatum</Label>
              <Input
                type="date"
                value={formData.geburtsdatum}
                onChange={(e) => setFormData({ ...formData, geburtsdatum: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Führerscheinklasse</Label>
              <Select
                value={formData.fuehrerscheinklasse}
                onValueChange={(value) => setFormData({ ...formData, fuehrerscheinklasse: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="B">B</SelectItem>
                  <SelectItem value="BE">BE</SelectItem>
                  <SelectItem value="A">A</SelectItem>
                  <SelectItem value="A1">A1</SelectItem>
                  <SelectItem value="A2">A2</SelectItem>
                  <SelectItem value="AM">AM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Adresse */}
          <div className="space-y-2">
            <Label>Adresse</Label>
            <Input
              placeholder="Strasse und Hausnummer"
              value={formData.adresse || ''}
              onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>PLZ</Label>
              <Input
                placeholder="z.B. 8000"
                value={formData.plz || ''}
                onChange={(e) => setFormData({ ...formData, plz: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Ort</Label>
              <Input
                placeholder="z.B. Zürich"
                value={formData.ort || ''}
                onChange={(e) => setFormData({ ...formData, ort: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Halter-Nr.</Label>
              <Input
                placeholder="Vom Lernfahrausweis"
                value={formData.halter_nr || ''}
                onChange={(e) => setFormData({ ...formData, halter_nr: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Abo-Typ</Label>
                <Select
                  value={formData.abo_typ}
                  onValueChange={(value) => {
                    const lektionenMap = {
                        '5er_abo_aktion': 5,
                        '5er_abo_normal': 5,
                        '10er_abo': 10,
                        '15er_abo': 15,
                        '20er_abo': 20,
                        'einzellektion': 1,
                        'doppellektion': 2,
                        'pruefung': 0
                      };
                    setFormData({ 
                      ...formData, 
                      abo_typ: value,
                      verfuegbare_lektionen: lektionenMap[value] || 0
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Abo auswählen" />
                  </SelectTrigger>
                  <SelectContent>
                            <SelectItem value="5er_abo_aktion">5er Abo Aktion</SelectItem>
                            <SelectItem value="5er_abo_normal">5er Abo Normal</SelectItem>
                            <SelectItem value="10er_abo">10er Abo</SelectItem>
                            <SelectItem value="15er_abo">15er Abo</SelectItem>
                            <SelectItem value="20er_abo">20er Abo</SelectItem>
                            <SelectItem value="einzellektion">Einzellektion</SelectItem>
                            <SelectItem value="doppellektion">Doppellektion</SelectItem>
                            <SelectItem value="pruefung">Prüfung</SelectItem>
                          </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Verfügbare Lektionen</Label>
                <Input
                  type="number"
                  min="0"
                  value={formData.verfuegbare_lektionen || 0}
                  onChange={(e) => setFormData({ ...formData, verfuegbare_lektionen: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            {formData.abo_typ && (
              <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Abo-Preis (CHF)</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="z.B. 425.00"
                      value={formData.abo_preis || ''}
                      onChange={(e) => setFormData({ ...formData, abo_preis: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="flex items-end">
                    <div className="flex items-center space-x-2 h-10">
                      <Checkbox
                        id="abo_bezahlt"
                        checked={formData.abo_bezahlt}
                        onCheckedChange={(checked) => setFormData({ ...formData, abo_bezahlt: checked })}
                      />
                      <label
                        htmlFor="abo_bezahlt"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Bezahlt
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Lernfahrausweis Foto</Label>
              <div className="flex flex-col gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file, 'lernfahrausweis');
                  }}
                  disabled={uploadingLernfahrausweis || extractingData}
                />
                {(uploadingLernfahrausweis || extractingData) && (
                  <div className="flex items-center gap-2 text-sm text-blue-600">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{extractingData ? 'Daten werden extrahiert...' : 'Hochladen...'}</span>
                  </div>
                )}
                {formData.lernfahrausweis_foto && !uploadingLernfahrausweis && (
                  <div 
                    className="relative cursor-pointer group"
                    onClick={() => setPreviewImage(formData.lernfahrausweis_foto)}
                  >
                    <img 
                      src={formData.lernfahrausweis_foto} 
                      alt="Lernfahrausweis" 
                      className="w-full h-32 object-cover rounded-lg border"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <ZoomIn className="w-8 h-8 text-white" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Beleg Foto</Label>
              <div className="flex flex-col gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file, 'beleg');
                  }}
                  disabled={uploadingBeleg}
                />
                {uploadingBeleg && (
                  <div className="flex items-center gap-2 text-sm text-blue-600">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Hochladen...</span>
                  </div>
                )}
                {formData.beleg_foto && !uploadingBeleg && (
                  <div 
                    className="relative cursor-pointer group"
                    onClick={() => setPreviewImage(formData.beleg_foto)}
                  >
                    <img 
                      src={formData.beleg_foto} 
                      alt="Beleg" 
                      className="w-full h-32 object-cover rounded-lg border"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <ZoomIn className="w-8 h-8 text-white" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Notizen</Label>
            <Textarea
              value={formData.notizen}
              onChange={(e) => setFormData({ ...formData, notizen: e.target.value })}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Abbrechen
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              {student ? 'Speichern' : 'Erstellen'}
            </Button>
          </div>
        </form>
      </div>

      {/* Bild-Vorschau Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <Button
              variant="ghost"
              size="icon"
              className="absolute -top-12 right-0 text-white hover:bg-white/20"
              onClick={() => setPreviewImage(null)}
            >
              <X className="w-6 h-6" />
            </Button>
            <img 
              src={previewImage} 
              alt="Vorschau" 
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}