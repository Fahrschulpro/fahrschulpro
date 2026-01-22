import React, { useState } from 'react';
import { X, Plus, Trash2, Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

const manoverOptions = {
  '01_einstellung_sitz': '01 - Einstellung Sitz / Spiegel / Kopflehne / Lenkrad',
  '02_lenkradbedienung': '02 - Lenkradbedienung',
  '03_rechtsanhalten_tasten': '03 - Rechtsanhalten Tasten',
  '04_schalten': '04 - Schalten 1-2-1 / Schalten aller Gänge',
  '05_zielbremsen': '05 - Zielbremsen',
  '06_anfahren_anhalten_ebene': '06 - Anfahren und Anhalten in der Ebene',
  '07_fahrzeug_starten_sichern': '07 - Fahrzeug starten / Sichern des Fahrzeuges in der Ebene',
  '08_1_blickfuehrung': '08.1 - Blickführung / Blicktechnik',
  '08_2_voraussicht': '08.2 Voraussicht',
  '09_fahrbahnbenuetzung': '09 - Fahrbahnbenützung',
  '10_geschwindigkeit_20_30_50': '10 - Geschwindigkeitsgestaltung 20/30/50',
  '11_geschwindigkeit_60_80': '11 - Geschwindigkeitsgestaltung 60/80',
  '12_anfahren_anhalten_berg': '12 - Anfahren und Anhalten am Berg',
  '13_blicksystematik': '13 - Blicksystematik (1-2-3)',
  '14_einfuegen_verkehr': '14 - Einfügen im Verkehr',
  '15_einspuren_radstreifen': '15 - Einspuren mit/ohne Radstreifen',
  '16_einspuren_einspurstrecken': '16 - Einspuren auf Einspurstrecken',
  '17_einspuren_tram_busspur': '17 - Einspuren und Wartemöglichkeiten auf Tram-/Busspur',
  '18_kreisverkehrsplatz': '18 - Kreisverkehrsplatz',
  '19_lichtsignale': '19 - Verhalten bei Lichtsignalen',
  '20_kurvenfahren': '20 - Kurvenfahren',
  '21_vortritt': '21 - Vortritt',
  '22_steigungen_gefaelle': '22 - Verkehren in Steigungen und Gefälle',
  '23_verkehrspartner': '23 - Verkehrspartner / 3-A-Training',
  '24_fahrspurwechsel': '24 - Fahrspurwechsel',
  '25_ueberholen_vorbeifahren': '25 - Überholen und Vorbeifahren',
  '26_oev_bahnuebergaenge': '26 - Verhalten gegenüber ÖV und Bahnübergänge',
  '27_lueckenbenutzung': '27 - Lückenbenutzung',
  '28_wegweiser_navigation': '28 - Fahren nach Wegweiser / Zielfahren / Navigation',
  '29_autobahn_autostrassen': '29 - Fahren auf Autobahnen und Autostrassen',
  '30_nacht_schlechte_sicht': '30 - Fahren bei Nacht und schlechter Sicht / Witterung',
  '31_schwierige_situationen': '31 - Schwierige Verkehrspartner/-situationen',
  '32_sichern_steigung_gefaelle': '32 - Sichern des Fahrzeuges in Steigung und Gefälle',
  '33_rueckwaertsfahren': '33 - Rückwärtsfahren',
  '34_wenden': '34 - Wenden',
  '35_parkieren_vorwaerts_rechtwinklig': '35 - Parkieren vorwärts rechtwinklig',
  '36_parkieren_rueckwaerts_rechtwinklig': '36 - Parkieren rückwärts rechtwinklig',
  '37_parkieren_seitwaerts': '37 - Parkieren seitwärts',
  '38_parkieren_allgemein': '38 - Parkieren allgemein',
  '39_notbremsung': '39 - Notbremsung'
};

export default function LerninhaltDialog({ lerninhalt, onClose, onSave }) {
  const [formData, setFormData] = useState(lerninhalt || {
    manoever: '',
    titel: '',
    beschreibung: '',
    bilder: [],
    wichtige_punkte: [],
    haeufige_fehler: []
  });
  const [uploading, setUploading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const addWichtigerPunkt = () => {
    setFormData({
      ...formData,
      wichtige_punkte: [...(formData.wichtige_punkte || []), '']
    });
  };

  const updateWichtigerPunkt = (index, value) => {
    const newPunkte = [...formData.wichtige_punkte];
    newPunkte[index] = value;
    setFormData({ ...formData, wichtige_punkte: newPunkte });
  };

  const removeWichtigerPunkt = (index) => {
    const newPunkte = formData.wichtige_punkte.filter((_, i) => i !== index);
    setFormData({ ...formData, wichtige_punkte: newPunkte });
  };

  const addHaeufigerFehler = () => {
    setFormData({
      ...formData,
      haeufige_fehler: [...(formData.haeufige_fehler || []), '']
    });
  };

  const updateHaeufigerFehler = (index, value) => {
    const newFehler = [...formData.haeufige_fehler];
    newFehler[index] = value;
    setFormData({ ...formData, haeufige_fehler: newFehler });
  };

  const removeHaeufigerFehler = (index) => {
    const newFehler = formData.haeufige_fehler.filter((_, i) => i !== index);
    setFormData({ ...formData, haeufige_fehler: newFehler });
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        uploadedUrls.push(file_url);
      }
      const updatedFormData = {
        ...formData,
        bilder: [...(formData.bilder || []), ...uploadedUrls]
      };
      setFormData(updatedFormData);
      toast.success(`${uploadedUrls.length} Bild(er) hochgeladen`);
      
      // Automatisch speichern wenn Lerninhalt bereits existiert
      if (lerninhalt?.id) {
        onSave(updatedFormData);
      }
    } catch (error) {
      toast.error('Fehler beim Hochladen der Bilder');
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {lerninhalt ? 'Lerninhalt bearbeiten' : 'Neuer Lerninhalt'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-2">
            <Label>Manöver *</Label>
            <Select
              required
              value={formData.manoever}
              onValueChange={(value) => setFormData({ ...formData, manoever: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Manöver auswählen" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(manoverOptions).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Titel *</Label>
            <Input
              required
              value={formData.titel}
              onChange={(e) => setFormData({ ...formData, titel: e.target.value })}
              placeholder="z.B. Grundlagen des Seitwärtsparkierens"
            />
          </div>

          <div className="space-y-2">
            <Label>Beschreibung</Label>
            <Textarea
              value={formData.beschreibung}
              onChange={(e) => setFormData({ ...formData, beschreibung: e.target.value })}
              rows={4}
              placeholder="Allgemeine Beschreibung des Manövers..."
            />
          </div>

          {/* Bilder Upload */}
          <div className="space-y-3">
            <Label>Bilder</Label>
            <div className="flex gap-2">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
                id="image-upload"
                disabled={uploading}
              />
              <label htmlFor="image-upload">
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploading}
                  asChild
                >
                  <span>
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Hochladen...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Bilder hochladen
                      </>
                    )}
                  </span>
                </Button>
              </label>
            </div>

            {/* Bilder Vorschau */}
            {formData.bilder && formData.bilder.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {formData.bilder.map((bild, index) => (
                  <div key={index} className="relative group">
                    <img 
                      src={bild} 
                      alt={`Bild ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border-2 border-slate-200"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => {
                        const updatedFormData = { 
                          ...formData, 
                          bilder: formData.bilder.filter((_, i) => i !== index) 
                        };
                        setFormData(updatedFormData);
                        // Automatisch speichern wenn Lerninhalt bereits existiert
                        if (lerninhalt?.id) {
                          onSave(updatedFormData);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Wichtige Punkte</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addWichtigerPunkt}
              >
                <Plus className="w-4 h-4 mr-1" />
                Hinzufügen
              </Button>
            </div>
            {formData.wichtige_punkte?.map((punkt, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={punkt}
                  onChange={(e) => updateWichtigerPunkt(index, e.target.value)}
                  placeholder="Wichtiger Punkt..."
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeWichtigerPunkt(index)}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Häufige Fehler</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addHaeufigerFehler}
              >
                <Plus className="w-4 h-4 mr-1" />
                Hinzufügen
              </Button>
            </div>
            {formData.haeufige_fehler?.map((fehler, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={fehler}
                  onChange={(e) => updateHaeufigerFehler(index, e.target.value)}
                  placeholder="Häufiger Fehler..."
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeHaeufigerFehler(index)}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Abbrechen
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              {lerninhalt ? 'Speichern' : 'Erstellen'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}