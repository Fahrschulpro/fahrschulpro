import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { FileText, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

export default function RechnungenOverview() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: rechnungen = [], isLoading } = useQuery({
    queryKey: ['alleRechnungen', user?.email],
    queryFn: () => base44.entities.Rechnung.filter({ created_by: user.email }),
    enabled: !!user?.email
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students', user?.email],
    queryFn: () => base44.entities.Student.filter({ created_by: user.email }),
    enabled: !!user?.email
  });

  const getStudentName = (studentId) => {
    const student = students.find(s => s.id === studentId);
    return student ? `${student.vorname} ${student.nachname}` : 'Unbekannt';
  };

  const offeneRechnungen = rechnungen.filter(r => r.status === 'offen');
  const bezahlteRechnungen = rechnungen.filter(r => r.status === 'bezahlt');
  
  const offenerBetrag = offeneRechnungen.reduce((sum, r) => sum + (r.betrag || 0), 0);
  const bezahlterBetrag = bezahlteRechnungen.reduce((sum, r) => sum + (r.betrag || 0), 0);

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 animate-pulse">
        <div className="h-6 bg-slate-200 rounded w-1/3 mb-4"></div>
        <div className="h-20 bg-slate-100 rounded"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
          <FileText className="w-5 h-5 text-amber-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Rechnungen</h2>
      </div>

      {/* Statistik-Balken */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-sm text-green-700 font-medium">Bezahlt</span>
          </div>
          <p className="text-2xl font-bold text-green-700">CHF {bezahlterBetrag.toFixed(2)}</p>
          <p className="text-xs text-green-600">{bezahlteRechnungen.length} Rechnungen</p>
        </div>
        <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-amber-600" />
            <span className="text-sm text-amber-700 font-medium">Offen</span>
          </div>
          <p className="text-2xl font-bold text-amber-700">CHF {offenerBetrag.toFixed(2)}</p>
          <p className="text-xs text-amber-600">{offeneRechnungen.length} Rechnungen</p>
        </div>
      </div>

      {/* Offene Rechnungen Liste */}
      {offeneRechnungen.length > 0 ? (
        <div>
          <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Offene Rechnungen
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {offeneRechnungen
              .sort((a, b) => new Date(a.faellig_datum || a.datum) - new Date(b.faellig_datum || b.datum))
              .slice(0, 5)
              .map((rechnung) => {
                const isOverdue = rechnung.faellig_datum && new Date(rechnung.faellig_datum) < new Date();
                return (
                  <div
                    key={rechnung.id}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      isOverdue ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <p className="font-medium text-slate-900 text-sm">
                        {getStudentName(rechnung.student_id)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {rechnung.rechnungsnummer || `#${rechnung.id?.slice(-6)}`}
                        {rechnung.faellig_datum && (
                          <span className={isOverdue ? 'text-red-600 ml-2' : 'ml-2'}>
                            • Faellig: {format(new Date(rechnung.faellig_datum), 'dd.MM.yyyy')}
                          </span>
                        )}
                      </p>
                    </div>
                    <p className={`font-bold ${isOverdue ? 'text-red-600' : 'text-slate-900'}`}>
                      CHF {rechnung.betrag?.toFixed(2)}
                    </p>
                  </div>
                );
              })}
          </div>
          {offeneRechnungen.length > 5 && (
            <p className="text-xs text-slate-500 mt-2 text-center">
              + {offeneRechnungen.length - 5} weitere offene Rechnungen
            </p>
          )}
        </div>
      ) : (
        <div className="text-center py-4 text-slate-400">
          <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-400" />
          <p className="text-sm">Alle Rechnungen bezahlt!</p>
        </div>
      )}
    </div>
  );
}