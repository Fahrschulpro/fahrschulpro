import React from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ManoeverLerninhaltDialog({ title, lerninhalt, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex items-center justify-between">
          <h3 className="font-bold text-xl">Anhänge</h3>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/20">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6">
          <h4 className="font-bold text-lg text-slate-900 mb-4">{title}</h4>

          {lerninhalt ? (
            <div className="space-y-6">
              {/* Bilder - direkt anzeigen */}
              {lerninhalt.bilder && lerninhalt.bilder.length > 0 && (
                <div>
                  <h5 className="font-semibold text-slate-700 mb-3">Bilder ({lerninhalt.bilder.length})</h5>
                  <div className="space-y-6">
                    {lerninhalt.bilder.map((bild, index) => (
                      <div key={index}>
                        <img 
                          src={bild} 
                          alt={`Lerninhalt Bild ${index + 1}`}
                          className="w-full rounded-lg shadow-md border border-slate-200"
                          crossOrigin="anonymous"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Beschreibung */}
              {lerninhalt.beschreibung && (
                <div>
                  <h5 className="font-semibold text-slate-700 mb-2">Beschreibung</h5>
                  <p className="text-slate-600 whitespace-pre-wrap">{lerninhalt.beschreibung}</p>
                </div>
              )}

              {/* Wichtige Punkte */}
              {lerninhalt.wichtige_punkte && lerninhalt.wichtige_punkte.length > 0 && (
                <div>
                  <h5 className="font-semibold text-slate-700 mb-2">Wichtige Punkte</h5>
                  <ul className="space-y-2">
                    {lerninhalt.wichtige_punkte.map((punkt, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-blue-600 mt-1">•</span>
                        <span className="text-slate-600">{punkt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Häufige Fehler */}
              {lerninhalt.haeufige_fehler && lerninhalt.haeufige_fehler.length > 0 && (
                <div>
                  <h5 className="font-semibold text-slate-700 mb-2">Häufige Fehler</h5>
                  <ul className="space-y-2">
                    {lerninhalt.haeufige_fehler.map((fehler, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-red-600 mt-1">✕</span>
                        <span className="text-slate-600">{fehler}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <ImageIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">Keine Lerninhalte für dieses Thema vorhanden.</p>
              <p className="text-sm text-slate-400 mt-2">
                Lerninhalte können unter "Lerninhalte" erstellt werden.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}