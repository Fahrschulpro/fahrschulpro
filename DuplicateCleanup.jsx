import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Trash2, AlertTriangle, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function DuplicateCleanup({ lessons, students, onComplete }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const queryClient = useQueryClient();

  // Finde Duplikate: gleicher Schüler, gleiches Datum, gleiche Uhrzeit
  const findDuplicates = () => {
    const grouped = {};
    
    lessons.forEach(lesson => {
      const key = `${lesson.student_id}_${lesson.datum}_${lesson.uhrzeit}`;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(lesson);
    });

    // Finde Gruppen mit mehr als einem Eintrag
    const duplicateGroups = Object.entries(grouped)
      .filter(([_, group]) => group.length > 1)
      .map(([key, group]) => {
        // Sortiere nach created_date, behalte den ältesten
        const sorted = [...group].sort((a, b) => 
          new Date(a.created_date) - new Date(b.created_date)
        );
        return {
          key,
          keep: sorted[0],
          delete: sorted.slice(1)
        };
      });

    return duplicateGroups;
  };

  const duplicates = findDuplicates();
  const totalDuplicates = duplicates.reduce((sum, g) => sum + g.delete.length, 0);

  const getStudentName = (studentId) => {
    const student = students.find(s => s.id === studentId);
    return student ? `${student.vorname} ${student.nachname}` : 'Unbekannt';
  };

  const handleCleanup = async () => {
    setIsProcessing(true);
    let deleted = 0;
    let errors = 0;

    for (const group of duplicates) {
      for (const lesson of group.delete) {
        try {
          await base44.entities.Fahrstunde.delete(lesson.id);
          deleted++;
        } catch (err) {
          console.error('Fehler beim Löschen:', err);
          errors++;
        }
      }
    }

    setResults({ deleted, errors });
    setIsProcessing(false);
    queryClient.invalidateQueries({ queryKey: ['lessons'] });
    
    if (onComplete) {
      setTimeout(onComplete, 2000);
    }
  };

  if (results) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
        <div className="flex items-center gap-3 mb-4">
          <Check className="w-8 h-8 text-green-600" />
          <h3 className="text-lg font-bold text-slate-900">Bereinigung abgeschlossen</h3>
        </div>
        <p className="text-slate-600">
          {results.deleted} Duplikat(e) gelöscht.
          {results.errors > 0 && ` ${results.errors} Fehler.`}
        </p>
      </div>
    );
  }

  if (totalDuplicates === 0) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
        <div className="flex items-center gap-3">
          <Check className="w-6 h-6 text-green-600" />
          <p className="text-slate-600">Keine Duplikate gefunden.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
      <div className="flex items-center gap-3 mb-4">
        <AlertTriangle className="w-6 h-6 text-amber-500" />
        <h3 className="text-lg font-bold text-slate-900">
          {totalDuplicates} Duplikat(e) gefunden
        </h3>
      </div>

      <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
        {duplicates.map((group, idx) => (
          <div key={idx} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <div className="font-medium text-slate-900 mb-2">
              {getStudentName(group.keep.student_id)} - {format(new Date(group.keep.datum), 'dd.MM.yyyy', { locale: de })} {group.keep.uhrzeit}
            </div>
            <div className="text-sm text-slate-600 mb-2">
              <span className="text-green-600">✓ Behalten:</span> ID {group.keep.id.slice(-6)}
            </div>
            <div className="text-sm text-red-600">
              <span>✗ Löschen:</span> {group.delete.map(l => `ID ${l.id.slice(-6)}`).join(', ')}
            </div>
          </div>
        ))}
      </div>

      <Button 
        onClick={handleCleanup} 
        disabled={isProcessing}
        className="w-full bg-red-600 hover:bg-red-700"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Wird bereinigt...
          </>
        ) : (
          <>
            <Trash2 className="w-4 h-4 mr-2" />
            {totalDuplicates} Duplikat(e) jetzt löschen
          </>
        )}
      </Button>
    </div>
  );
}