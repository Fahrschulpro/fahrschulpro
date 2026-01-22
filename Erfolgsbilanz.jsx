import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ErfolgsquoteCard from '../components/dashboard/ErfolgsquoteCard';

export default function Erfolgsbilanz() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());

  // Jahre von 2020 bis aktuelles Jahr
  const years = [];
  for (let y = currentYear; y >= 2020; y--) {
    years.push(y);
  }

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const isAdmin = user?.role === 'admin';

  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students', user?.email],
    queryFn: async () => {
      return await base44.entities.Student.filter({ created_by: user.email });
    },
    staleTime: 60000,
    refetchOnWindowFocus: false,
    enabled: !!user?.email
  });

  // Extrahiere alle Prüfungen aus den Schülerdaten
  const pruefungen = useMemo(() => {
    const allePruefungen = [];
    const pruefungsTypen = ['pruefung_1', 'pruefung_2', 'pruefung_3', 'kontrollfahrt'];
    
    students.forEach(student => {
      pruefungsTypen.forEach(typ => {
        const status = student[`${typ}_status`];
        const datum = student[`${typ}_datum`];
        
        // Nur wenn Status gesetzt ist (bestanden oder nicht_bestanden)
        if (status && status !== 'nicht_angetreten') {
          allePruefungen.push({
            student_id: student.id,
            student_name: `${student.vorname} ${student.nachname}`,
            typ: typ,
            status: status,
            datum: datum,
            experte: student[`${typ}_experte`],
            kommentar: student[`${typ}_kommentar`]
          });
        }
      });
    });
    
    return allePruefungen;
  }, [students]);

  // Filtere Prüfungen nach ausgewähltem Jahr
  const filteredPruefungen = pruefungen.filter(p => {
    if (!p.datum) return true; // Wenn kein Datum, zeige trotzdem an
    const year = new Date(p.datum).getFullYear();
    return year === parseInt(selectedYear);
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Erfolgsquote</h1>
          <p className="text-slate-500">Übersicht über die Prüfungsergebnisse</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600">Jahr:</span>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map(year => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <ErfolgsquoteCard pruefungen={filteredPruefungen} selectedYear={selectedYear} />
      )}
    </div>
  );
}