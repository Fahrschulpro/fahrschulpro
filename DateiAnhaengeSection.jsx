import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  ArrowLeft, Plus, Trash2, MessageCircle, Download, 
  Loader2, X, Image as ImageIcon, FileText 
} from 'lucide-react';
import { format } from 'date-fns';

export default function DateiAnhaengeSection({ student, onBack, onUpdate }) {
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const queryClient = useQueryClient();

  const dokumente = student.dokumente || [];
  const lernfahrausweis = student.lernfahrausweis_foto;
  const beleg = student.beleg_foto;

  const updateStudentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Student.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    }
  });

  const handleUploadDocument = async (file, type = 'dokument') => {
    if (type === 'dokument' && dokumente.length >= 10) {
      alert('Maximal 10 Dokumente erlaubt');
      return;
    }
    
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      if (type === 'lernfahrausweis') {
        await updateStudentMutation.mutateAsync({
          id: student.id,
          data: { lernfahrausweis_foto: file_url }
        });
      } else if (type === 'beleg') {
        await updateStudentMutation.mutateAsync({
          id: student.id,
          data: { beleg_foto: file_url }
        });
      } else {
        const newDoc = {
          name: file.name,
          url: file_url,
          typ: file.type,
          datum: new Date().toISOString()
        };
        await updateStudentMutation.mutateAsync({
          id: student.id,
          data: { dokumente: [...dokumente, newDoc] }
        });
      }
    } catch (error) {
      alert('Fehler beim Hochladen: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (index) => {
    if (!window.confirm('Dokument wirklich löschen?')) return;
    const updatedDocs = dokumente.filter((_, i) => i !== index);
    await updateStudentMutation.mutateAsync({
      id: student.id,
      data: { dokumente: updatedDocs }
    });
  };

  const handleDeleteSpecial = async (type) => {
    if (!window.confirm('Wirklich löschen?')) return;
    await updateStudentMutation.mutateAsync({
      id: student.id,
      data: { [type]: '' }
    });
  };

  const handleShare = async (url, name) => {
    if (student.telefon) {
      const text = encodeURIComponent(`Hallo ${student.vorname}, hier ist dein Dokument: ${url}`);
      const phone = student.telefon.replace(/\s/g, '').replace('+', '');
      window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
    }
  };

  const isImage = (url) => {
    return url && (url.includes('.jpg') || url.includes('.jpeg') || url.includes('.png') || url.includes('.gif') || url.includes('.webp') || url.includes('image'));
  };

  return (
    <div className="bg-white min-h-[400px]">
      {/* Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] p-4"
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

      <div className="border-b border-slate-200 p-4">
        <h2 className="text-xl font-semibold text-slate-800">
          Dateianhänge von {student.vorname} {student.nachname}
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

        {/* Lernfahrausweis */}
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800">Lernfahrausweis</h3>
            <Input
              type="file"
              accept="image/*"
              className="w-auto"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadDocument(file, 'lernfahrausweis');
              }}
              disabled={uploading}
            />
          </div>
          {lernfahrausweis ? (
            <div className="relative group">
              <img 
                src={lernfahrausweis} 
                alt="Lernfahrausweis" 
                className="w-full max-w-md h-48 object-cover rounded-lg cursor-pointer hover:opacity-90 transition"
                onClick={() => setPreviewImage(lernfahrausweis)}
              />
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => {
                  const a = document.createElement('a');
                  a.href = lernfahrausweis;
                  a.download = `Lernfahrausweis_${student.vorname}_${student.nachname}.jpg`;
                  a.click();
                }}>
                  <Download className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => handleShare(lernfahrausweis, 'Lernfahrausweis')} disabled={!student.telefon}>
                  <MessageCircle className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="destructive" className="h-8 w-8" onClick={() => handleDeleteSpecial('lernfahrausweis_foto')}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-md h-32 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
              Kein Lernfahrausweis hochgeladen
            </div>
          )}
        </div>

        {/* Zahlungsbeleg */}
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800">Zahlungsbeleg</h3>
            <Input
              type="file"
              accept="image/*"
              className="w-auto"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadDocument(file, 'beleg');
              }}
              disabled={uploading}
            />
          </div>
          {beleg ? (
            <div className="relative group">
              <img 
                src={beleg} 
                alt="Zahlungsbeleg" 
                className="w-full max-w-md h-48 object-cover rounded-lg cursor-pointer hover:opacity-90 transition"
                onClick={() => setPreviewImage(beleg)}
              />
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => {
                  const a = document.createElement('a');
                  a.href = beleg;
                  a.download = `Zahlungsbeleg_${student.vorname}_${student.nachname}.jpg`;
                  a.click();
                }}>
                  <Download className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => handleShare(beleg, 'Zahlungsbeleg')} disabled={!student.telefon}>
                  <MessageCircle className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="destructive" className="h-8 w-8" onClick={() => handleDeleteSpecial('beleg_foto')}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-md h-32 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
              Kein Zahlungsbeleg hochgeladen
            </div>
          )}
        </div>

        {/* Weitere Dokumente */}
        <div className="bg-slate-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800">
              Weitere Dokumente ({dokumente.length}/10)
            </h3>
            <div className="flex items-center gap-2">
              {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
              <Input
                type="file"
                className="w-auto"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadDocument(file, 'dokument');
                }}
                disabled={uploading || dokumente.length >= 10}
              />
            </div>
          </div>

          {dokumente.length === 0 ? (
            <div className="text-center py-6 text-slate-400">
              Keine weiteren Dokumente vorhanden
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {dokumente.map((doc, idx) => (
                <div key={idx} className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                  {isImage(doc.url) ? (
                    <img 
                      src={doc.url} 
                      alt={doc.name}
                      className="w-full h-32 object-cover cursor-pointer hover:opacity-90"
                      onClick={() => setPreviewImage(doc.url)}
                    />
                  ) : (
                    <div 
                      className="w-full h-32 flex flex-col items-center justify-center bg-slate-100 cursor-pointer hover:bg-slate-200"
                      onClick={() => window.open(doc.url, '_blank')}
                    >
                      <FileText className="w-10 h-10 text-slate-400" />
                    </div>
                  )}
                  <div className="p-2 text-xs text-slate-600 truncate border-t">{doc.name}</div>
                  {/* Aktionsbalken */}
                  <div className="flex border-t border-slate-200">
                    <button 
                      className="flex-1 py-2 text-xs text-blue-600 hover:bg-blue-50 flex items-center justify-center gap-1 border-r"
                      onClick={() => {
                        const a = document.createElement('a');
                        a.href = doc.url;
                        a.download = `${doc.name.replace(/\.[^/.]+$/, '')}_${student.vorname}_${student.nachname}${doc.name.match(/\.[^/.]+$/)?.[0] || ''}`;
                        a.click();
                      }}
                    >
                      <Download className="w-3 h-3" /> Download
                    </button>
                    <button 
                      className="flex-1 py-2 text-xs text-emerald-600 hover:bg-emerald-50 flex items-center justify-center gap-1 border-r"
                      onClick={() => handleShare(doc.url, doc.name)}
                      disabled={!student.telefon}
                    >
                      <MessageCircle className="w-3 h-3" /> WA
                    </button>
                    <button 
                      className="flex-1 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center justify-center gap-1"
                      onClick={() => handleDeleteDocument(idx)}
                    >
                      <Trash2 className="w-3 h-3" /> Löschen
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}