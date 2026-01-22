import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, BookOpen, Edit2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import LerninhaltDialog from '../components/lerninhalte/LerninhaltDialog';

const manoverLabels = {
  rechtwinklig_vorwaerts_parkieren: 'Rechtwinklig vorwärts parkieren',
  rechtwinklig_rueckwaerts_parkieren: 'Rechtwinklig rückwärts parkieren',
  schraeg_vorwaerts_parkieren: 'Schräg vorwärts parkieren',
  schraeg_rueckwaerts_parkieren: 'Schräg rückwärts parkieren',
  seitwaerts_parkieren_links: 'Seitwärts parkieren links',
  seitwaerts_parkieren_rechts: 'Seitwärts parkieren rechts',
  wenden: 'Wenden',
  rueckwaerts_fahren: 'Rückwärts fahren',
  anfahren_am_berg: 'Anfahren am Berg',
  kreisel_befahren: 'Kreisel befahren',
  autobahn_auffahren: 'Autobahn auffahren',
  autobahn_abfahren: 'Autobahn abfahren',
  ueberholen: 'Überholen',
  spurwechsel: 'Spurwechsel',
  vortritt_gewaehren: 'Vortritt gewähren',
  abbiegen_links: 'Abbiegen links',
  abbiegen_rechts: 'Abbiegen rechts'
};

export default function Lerninhalte() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [selectedLerninhalt, setSelectedLerninhalt] = useState(null);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const isAdmin = user?.role === 'admin';

  const { data: lerninhalte = [], isLoading } = useQuery({
    queryKey: ['lerninhalte'],
    queryFn: async () => {
      return await base44.asServiceRole.entities.Lerninhalt.list();
    },
    enabled: !!user?.email
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Lerninhalt.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lerninhalte'] });
      setShowDialog(false);
      setSelectedLerninhalt(null);
    },
    onError: (error) => {
      console.error('Create error:', error);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.asServiceRole.entities.Lerninhalt.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lerninhalte'] });
      setSelectedLerninhalt(null);
      setShowDialog(false);
    },
    onError: (error) => {
      console.error('Update error:', error);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.asServiceRole.entities.Lerninhalt.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lerninhalte'] });
    }
  });

  const filteredLerninhalte = lerninhalte.filter(l =>
    l.titel?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.manoever?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (lerninhalt) => {
    setSelectedLerninhalt(lerninhalt);
    setShowDialog(true);
  };

  const handleDelete = (id) => {
    if (confirm('Möchten Sie diesen Lerninhalt wirklich löschen?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Lerninhalte</h1>
          <p className="text-slate-500">Tipps und Anleitungen für Fahrmanöver</p>
        </div>
        <Button
          onClick={() => {
            setSelectedLerninhalt(null);
            setShowDialog(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/30"
        >
          <Plus className="w-4 h-4 mr-2" />
          Neuer Lerninhalt
        </Button>
      </div>

      <Input
        placeholder="Lerninhalte durchsuchen..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="bg-white border-slate-200"
      />

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredLerninhalte.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-400">Keine Lerninhalte gefunden</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLerninhalte.map((lerninhalt) => (
            <div
              key={lerninhalt.id}
              className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200/60 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                    <h3 className="font-bold text-slate-900">{lerninhalt.titel}</h3>
                  </div>
                  <p className="text-sm text-slate-500 mb-3">
                    {manoverLabels[lerninhalt.manoever] || lerninhalt.manoever}
                  </p>
                </div>
              </div>

              {lerninhalt.bilder && lerninhalt.bilder.length > 0 && (
                <div className="mb-4">
                  <img 
                    src={lerninhalt.bilder[0]} 
                    alt={lerninhalt.titel}
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  {lerninhalt.bilder.length > 1 && (
                    <p className="text-xs text-slate-500 mt-1">
                      +{lerninhalt.bilder.length - 1} weitere Bilder
                    </p>
                  )}
                </div>
              )}

              {lerninhalt.beschreibung && (
                <p className="text-sm text-slate-600 mb-4 line-clamp-3">
                  {lerninhalt.beschreibung}
                </p>
              )}

              {lerninhalt.wichtige_punkte && lerninhalt.wichtige_punkte.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    {lerninhalt.wichtige_punkte.length} wichtige Punkte
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleEdit(lerninhalt)}
                >
                  <Edit2 className="w-3 h-3 mr-1" />
                  Bearbeiten
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => handleDelete(lerninhalt.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showDialog && (
        <LerninhaltDialog
          lerninhalt={selectedLerninhalt}
          onClose={() => {
            setShowDialog(false);
            setSelectedLerninhalt(null);
          }}
          onSave={(data) => {
            if (selectedLerninhalt?.id) {
              updateMutation.mutate({ id: selectedLerninhalt.id, data });
            } else {
              createMutation.mutate(data);
            }
          }}
        />
      )}
    </div>
  );
}