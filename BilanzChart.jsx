import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { parseISO, format, startOfMonth, endOfMonth } from 'date-fns';
import { de } from 'date-fns/locale';

export default function BilanzChart({ zahlungen, ausgaben, zeitraum, selectedYear }) {
  const chartData = useMemo(() => {
    if (zeitraum === 'jahr') {
      // Monatliche Daten für das Jahr
      const monate = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
      
      return monate.map((name, index) => {
        const start = startOfMonth(new Date(selectedYear, index, 1));
        const end = endOfMonth(new Date(selectedYear, index, 1));
        
        const einnahmen = zahlungen
          .filter(z => {
            const datum = parseISO(z.datum);
            return datum >= start && datum <= end;
          })
          .reduce((sum, z) => sum + (z.betrag || 0), 0);
        
        const ausgabenSum = ausgaben
          .filter(a => {
            const datum = parseISO(a.datum);
            return datum >= start && datum <= end;
          })
          .reduce((sum, a) => sum + (a.betrag || 0), 0);
        
        return {
          name,
          Einnahmen: einnahmen,
          Ausgaben: ausgabenSum,
          Gewinn: einnahmen - ausgabenSum
        };
      });
    } else {
      // Für Monatsansicht: Wöchentliche Daten (vereinfacht als Tage)
      return [];
    }
  }, [zahlungen, ausgaben, zeitraum, selectedYear]);

  if (zeitraum !== 'jahr' || chartData.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h3 className="font-semibold text-slate-900 mb-4">Jahresübersicht {selectedYear}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
          <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
          <Tooltip 
            formatter={(value) => `CHF ${value.toFixed(2)}`}
            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
          />
          <Legend />
          <Bar dataKey="Einnahmen" fill="#22c55e" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Ausgaben" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}