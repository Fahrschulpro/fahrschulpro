import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Award, XCircle } from 'lucide-react';

export default function ErfolgsquoteCard({ pruefungen = [], selectedYear }) {
  const bestanden = pruefungen.filter(p => p.status === 'bestanden').length;
  const nichtBestanden = pruefungen.filter(p => p.status === 'nicht_bestanden').length;
  const gesamt = bestanden + nichtBestanden;
  
  const prozentBestanden = gesamt > 0 ? Math.round((bestanden / gesamt) * 100) : 0;
  const prozentNichtBestanden = gesamt > 0 ? Math.round((nichtBestanden / gesamt) * 100) : 0;

  const chartData = [
    { name: 'Bestanden', value: bestanden, color: '#22c55e' },
    { name: 'Nicht bestanden', value: nichtBestanden, color: '#ef4444' }
  ];

  // Zeige nur Daten die > 0 sind für das Diagramm
  const filteredData = chartData.filter(d => d.value > 0);

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
      <h3 className="text-lg font-bold text-slate-900 mb-4">
        Erfolgsquote Prüfungen {selectedYear}
      </h3>
      
      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Statistik-Spalten */}
        <div className="flex gap-6 flex-1">
          {/* Bestanden */}
          <div className="flex-1 bg-green-50 rounded-xl p-4 border-2 border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-green-700">Bestanden</span>
            </div>
            <div className="text-4xl font-bold text-green-600">{bestanden}</div>
            <div className="text-sm text-green-600 mt-1">{prozentBestanden}%</div>
          </div>

          {/* Nicht bestanden */}
          <div className="flex-1 bg-red-50 rounded-xl p-4 border-2 border-red-200">
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-5 h-5 text-red-600" />
              <span className="text-sm font-medium text-red-700">Nicht bestanden</span>
            </div>
            <div className="text-4xl font-bold text-red-600">{nichtBestanden}</div>
            <div className="text-sm text-red-600 mt-1">{prozentNichtBestanden}%</div>
          </div>
        </div>

        {/* Kreis-Diagramm */}
        <div className="w-40 h-40 relative">
          {gesamt > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={filteredData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {filteredData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-36 h-36 rounded-full border-8 border-slate-200 flex items-center justify-center">
                <span className="text-slate-400 text-sm text-center">Keine Daten</span>
              </div>
            </div>
          )}
          {gesamt > 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-900">{prozentBestanden}%</div>
                <div className="text-xs text-slate-500">Quote</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {gesamt > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-200">
          <div className="flex justify-between text-sm text-slate-600">
            <span>Gesamt Prüfungen: <strong>{gesamt}</strong></span>
            <span>Erfolgsquote: <strong className="text-green-600">{prozentBestanden}%</strong></span>
          </div>
        </div>
      )}
    </div>
  );
}