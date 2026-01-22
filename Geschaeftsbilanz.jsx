import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { TrendingUp, TrendingDown, Plus, Wallet, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AusgabenDialog from '../components/bilanz/AusgabenDialog';
import EinnahmenDialog from '../components/bilanz/EinnahmenDialog';
import BilanzChart from '../components/bilanz/BilanzChart';
import BilanzPdfExport from '../components/bilanz/BilanzPdfExport';

export default function Geschaeftsbilanz() {
  const [zeitraum, setZeitraum] = useState('monat');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [showAusgabenDialog, setShowAusgabenDialog] = useState(false);
  const [showEinnahmenDialog, setShowEinnahmenDialog] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const isAdmin = user?.role === 'admin';

  const { data: zahlungen = [] } = useQuery({
    queryKey: ['zahlungen', user?.email],
    queryFn: async () => {
      return await base44.entities.Zahlung.filter({ created_by: user.email }, '-datum');
    },
    staleTime: 30000,
    enabled: !!user?.email
  });

  const { data: ausgaben = [] } = useQuery({
    queryKey: ['ausgaben', user?.email],
    queryFn: async () => {
      return await base44.entities.Ausgabe.filter({ created_by: user.email }, '-datum');
    },
    staleTime: 30000,
    enabled: !!user?.email
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students', user?.email],
    queryFn: async () => {
      return await base44.entities.Student.filter({ created_by: user.email });
    },
    enabled: !!user?.email
  });

  const getStudentName = (studentId) => {
    const student = students.find(s => s.id === studentId);
    return student ? `${student.vorname} ${student.nachname}` : 'Unbekannt';
  };

  const filteredData = useMemo(() => {
    let startDate, endDate;
    
    if (zeitraum === 'monat') {
      const date = new Date(selectedYear, selectedMonth, 1);
      startDate = startOfMonth(date);
      endDate = endOfMonth(date);
    } else {
      const date = new Date(selectedYear, 0, 1);
      startDate = startOfYear(date);
      endDate = endOfYear(date);
    }

    const filteredZahlungen = zahlungen.filter(z => {
      const datum = parseISO(z.datum);
      return datum >= startDate && datum <= endDate;
    });

    const filteredAusgaben = ausgaben.filter(a => {
      const datum = parseISO(a.datum);
      return datum >= startDate && datum <= endDate;
    });

    const totalEinnahmen = filteredZahlungen.reduce((sum, z) => sum + (z.betrag || 0), 0);
    const totalAusgaben = filteredAusgaben.reduce((sum, a) => sum + (a.betrag || 0), 0);
    const gewinn = totalEinnahmen - totalAusgaben;

    return {
      zahlungen: filteredZahlungen,
      ausgaben: filteredAusgaben,
      totalEinnahmen,
      totalAusgaben,
      gewinn
    };
  }, [zahlungen, ausgaben, zeitraum, selectedYear, selectedMonth]);

  const monate = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Geschäftsbilanz</h1>
          <p className="text-slate-500">Übersicht über Einnahmen und Ausgaben</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setShowEinnahmenDialog(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" />
            Einnahme
          </Button>
          <Button onClick={() => setShowAusgabenDialog(true)} className="bg-red-600 hover:bg-red-700">
            <Plus className="w-4 h-4 mr-2" />
            Ausgabe
          </Button>
          <Button onClick={() => setShowExportDialog(true)} variant="outline">
            <FileText className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3">
        <Select value={zeitraum} onValueChange={setZeitraum}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="monat">Monatlich</SelectItem>
            <SelectItem value="jahr">Jährlich</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
          <SelectTrigger className="w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map(year => (
              <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {zeitraum === 'monat' && (
          <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {monate.map((monat, index) => (
                <SelectItem key={index} value={index.toString()}>{monat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Übersichtskarten */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-6 h-6" />
            <span className="font-medium">Einnahmen</span>
          </div>
          <div className="text-3xl font-bold">CHF {filteredData.totalEinnahmen.toFixed(2)}</div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <TrendingDown className="w-6 h-6" />
            <span className="font-medium">Ausgaben</span>
          </div>
          <div className="text-3xl font-bold">CHF {filteredData.totalAusgaben.toFixed(2)}</div>
        </div>

        <div className={`rounded-xl p-6 text-white ${filteredData.gewinn >= 0 ? 'bg-gradient-to-br from-blue-500 to-blue-600' : 'bg-gradient-to-br from-orange-500 to-orange-600'}`}>
          <div className="flex items-center gap-3 mb-2">
            <Wallet className="w-6 h-6" />
            <span className="font-medium">{filteredData.gewinn >= 0 ? 'Gewinn' : 'Verlust'}</span>
          </div>
          <div className="text-3xl font-bold">CHF {Math.abs(filteredData.gewinn).toFixed(2)}</div>
        </div>
      </div>

      {/* Chart */}
      <BilanzChart 
        zahlungen={zahlungen} 
        ausgaben={ausgaben} 
        zeitraum={zeitraum} 
        selectedYear={selectedYear} 
      />

      {/* Detaillisten */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Einnahmen Liste */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="bg-green-50 border-b border-green-200 px-4 py-3 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <h3 className="font-semibold text-green-900">Einnahmen</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {filteredData.zahlungen.length === 0 ? (
              <div className="p-4 text-center text-slate-500">Keine Einnahmen in diesem Zeitraum</div>
            ) : (
              filteredData.zahlungen.map((zahlung) => (
                <div key={zahlung.id} className="p-4 flex justify-between items-center hover:bg-slate-50">
                  <div>
                    <div className="font-medium text-slate-900">{getStudentName(zahlung.student_id)}</div>
                    <div className="text-sm text-slate-500">
                      {format(parseISO(zahlung.datum), 'dd.MM.yyyy', { locale: de })}
                      {zahlung.beschreibung && ` • ${zahlung.beschreibung}`}
                    </div>
                  </div>
                  <div className="text-green-600 font-bold">+CHF {zahlung.betrag?.toFixed(2)}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Ausgaben Liste */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="bg-red-50 border-b border-red-200 px-4 py-3 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-red-600" />
            <h3 className="font-semibold text-red-900">Ausgaben</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {filteredData.ausgaben.length === 0 ? (
              <div className="p-4 text-center text-slate-500">Keine Ausgaben in diesem Zeitraum</div>
            ) : (
              filteredData.ausgaben.map((ausgabe) => (
                <div key={ausgabe.id} className="p-4 flex justify-between items-center hover:bg-slate-50">
                  <div className="flex items-center gap-3">
                    {ausgabe.beleg_foto && (
                      <img src={ausgabe.beleg_foto} alt="Beleg" className="w-10 h-10 object-cover rounded" />
                    )}
                    <div>
                      <div className="font-medium text-slate-900">{ausgabe.firma || 'Unbekannt'}</div>
                      <div className="text-sm text-slate-500">
                        {format(parseISO(ausgabe.datum), 'dd.MM.yyyy', { locale: de })}
                        {ausgabe.beschreibung && ` • ${ausgabe.beschreibung}`}
                      </div>
                    </div>
                  </div>
                  <div className="text-red-600 font-bold">-CHF {ausgabe.betrag?.toFixed(2)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showAusgabenDialog && (
        <AusgabenDialog onClose={() => setShowAusgabenDialog(false)} />
      )}

      {showEinnahmenDialog && (
        <EinnahmenDialog onClose={() => setShowEinnahmenDialog(false)} />
      )}

      {showExportDialog && (
        <BilanzPdfExport 
          onClose={() => setShowExportDialog(false)}
          zeitraum={zeitraum}
          selectedYear={selectedYear}
          selectedMonth={selectedMonth}
          data={filteredData}
          students={students}
        />
      )}
    </div>
  );
}