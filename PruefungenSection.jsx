import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, Save, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';

const pruefungsTypen = [
  { key: 'pruefung_1', label: '1. Prüfung' },
  { key: 'pruefung_2', label: '2. Prüfung' },
  { key: 'pruefung_3', label: '3. Prüfung' },
  { key: 'kontrollfahrt', label: 'Kontrollfahrt' }
];

export default function PruefungenSection({ student, onBack }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('pruefung_1');
  
  const getInitialData = (typ) => ({
    status: student[`${typ}_status`] || 'nicht_angetreten',
    kommentar: student[`${typ}_kommentar`] || '',
    experte: student[`${typ}_experte`] || '',
    datum: student[`${typ}_datum`] || ''
  });
  
  const [formData, setFormData] = useState({
    pruefung_1: getInitialData('pruefung_1'),
    pruefung_2: getInitialData('pruefung_2'),
    pruefung_3: getInitialData('pruefung_3'),
    kontrollfahrt: getInitialData('kontrollfahrt')
  });
  const [saved, setSaved] = useState(false);

  const updateStudentMutation = useMutation({
    mutationFn: (data) => base44.entities.Student.update(student.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    }
  });

  const createPruefungMutation = useMutation({
    mutationFn: (data) => base44.entities.Pruefung.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pruefungen'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  });

  const handleSave = async () => {
    // Alle Prüfungsdaten flach auf Student speichern
    const updateData = {};
    pruefungsTypen.forEach(({ key }) => {
      updateData[`${key}_status`] = formData[key].status;
      updateData[`${key}_kommentar`] = formData[key].kommentar;
      updateData[`${key}_experte`] = formData[key].experte;
      updateData[`${key}_datum`] = formData[key].datum;
    });
    
    // Allgemeinen Prüfungsstatus aktualisieren (letzte bestandene Prüfung)
    const bestandenePruefung = pruefungsTypen.find(({ key }) => formData[key].status === 'bestanden');
    if (bestandenePruefung) {
      updateData.pruefung_status = 'bestanden';
    } else {
      const nichtBestandenePruefung = pruefungsTypen.find(({ key }) => formData[key].status === 'nicht_bestanden');
      updateData.pruefung_status = nichtBestandenePruefung ? 'nicht_bestanden' : 'nicht_angetreten';
    }
    
    await updateStudentMutation.mutateAsync(updateData);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };
  
  const updateCurrentForm = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [activeTab]: { ...prev[activeTab], [field]: value }
    }));
  };
  
  const currentData = formData[activeTab];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="border-b border-slate-200 p-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Prüfungen - {student.vorname} {student.nachname}</h2>
          <Button variant="ghost" size="icon" onClick={onBack}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        <div className="p-4 space-y-4">
          {/* Fahrprüfung anmelden Link */}
          <a
            href="https://portal.stva.zh.ch/ecari-dispoweb/ui/app/init/#/conduite/prive/login"
            target="_blank"
            rel="noopener noreferrer"
            className="flex justify-between items-center p-3 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
          >
            <span className="font-medium text-blue-700">Fahrprüfung anmelden</span>
            <span className="text-blue-600 text-sm">→ STVA Portal</span>
          </a>
          
          {/* Tab-Auswahl */}
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            {pruefungsTypen.map(({ key, label }) => {
              const status = formData[key].status;
              const statusColor = status === 'bestanden' ? 'bg-green-500' : 
                                  status === 'nicht_bestanden' ? 'bg-red-500' : '';
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex-1 py-2 px-2 text-xs font-medium rounded-lg transition-all relative ${
                    activeTab === key
                      ? 'bg-white text-slate-900 shadow'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                  {statusColor && (
                    <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 ${statusColor} rounded-full border-2 border-white`} />
                  )}
                </button>
              );
            })}
          </div>
          
          {/* Prüfungsdetails für aktiven Tab */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-4">
            <h3 className="font-semibold text-amber-900 mb-3">
              {pruefungsTypen.find(t => t.key === activeTab)?.label}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-slate-600 block mb-1">Prüfungsdatum</label>
                <Input
                  type="date"
                  value={currentData.datum}
                  onChange={(e) => updateCurrentForm('datum', e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 block mb-1">Prüfungsstatus</label>
                <select
                  value={currentData.status}
                  onChange={(e) => updateCurrentForm('status', e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                >
                  <option value="nicht_angetreten">Nicht angetreten</option>
                  <option value="bestanden">Bestanden</option>
                  <option value="nicht_bestanden">Nicht bestanden</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-600 block mb-1">Prüfungsexperte</label>
                <Input
                  type="text"
                  placeholder="Name des Experten..."
                  value={currentData.experte}
                  onChange={(e) => updateCurrentForm('experte', e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 block mb-1">Prüfungskommentar</label>
                <Input
                  type="text"
                  placeholder="z.B. Bemerkungen..."
                  value={currentData.kommentar}
                  onChange={(e) => updateCurrentForm('kommentar', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Speichern Button */}
          <Button 
            onClick={handleSave} 
            disabled={updateStudentMutation.isPending || createPruefungMutation.isPending}
            className={`w-full ${saved ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}
          >
            {saved ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Gespeichert
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Speichern
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}