import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function ManoeverBewertungDialog({ manoever, datum, existingBewertung, onClose, onSave }) {
  const [bewertung, setBewertung] = useState(existingBewertung?.bewertung ?? null);
  const [kommentar, setKommentar] = useState(existingBewertung?.kommentar || '');

  const handleSave = () => {
    if (bewertung !== null) {
      onSave({ bewertung, kommentar });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h3 className="font-bold text-slate-900">Bewertung eintragen</h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <p className="text-sm text-slate-500 mb-1">Manöver</p>
            <p className="font-semibold text-slate-900">{manoever}</p>
          </div>

          <div>
            <p className="text-sm text-slate-500 mb-1">Datum</p>
            <p className="font-semibold text-slate-900">{datum}</p>
          </div>

          <div>
            <p className="text-sm text-slate-700 font-medium mb-3">Bewertung</p>
            <div className="flex gap-2 justify-center">
              {[0, 1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => setBewertung(rating)}
                  className={`w-12 h-12 rounded-full font-bold text-lg transition-all ${
                    bewertung === rating
                      ? 'bg-blue-600 text-white shadow-lg scale-110'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {rating}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm text-slate-700 font-medium mb-2">Kommentar</p>
            <Textarea
              value={kommentar}
              onChange={(e) => setKommentar(e.target.value)}
              placeholder="Notizen zur Bewertung..."
              rows={4}
              className="w-full"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={onClose}>
              Abbrechen
            </Button>
            <Button
              onClick={handleSave}
              disabled={bewertung === null}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Speichern
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}