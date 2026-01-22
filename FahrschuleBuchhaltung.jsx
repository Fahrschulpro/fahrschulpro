import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Check, DollarSign, FileText, TrendingUp, PieChart, Download } from 'lucide-react';

export default function FahrschuleBuchhaltung() {
  useEffect(() => {
    document.title = 'Fahrschule Buchhaltung - Einfache Finanzverwaltung für Fahrlehrer | FahrschulPro';
    const metaDescription = document.querySelector('meta[name="description"]') || document.createElement('meta');
    metaDescription.name = 'description';
    metaDescription.content = 'Einfache Buchhaltung für Schweizer Fahrschulen. Abos verwalten, Rechnungen erstellen, Einnahmen & Ausgaben tracken. Perfekt für selbstständige Fahrlehrer.';
    if (!document.querySelector('meta[name="description"]')) document.head.appendChild(metaDescription);
  }, []);

  const handleStartTrial = () => {
    base44.auth.redirectToLogin('/Dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#1e3a5f] to-[#2c5282] text-white py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Fahrschule Buchhaltung – Einfache Finanzverwaltung für Schweizer Fahrlehrer
            </h1>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              Schluss mit Excel-Chaos und Papierkram. Mit FahrschulPro behalten Sie Ihre Finanzen im Griff: Abos verwalten, Rechnungen erstellen, Zahlungen tracken und Geschäftsübersichten generieren. Alles digital, übersichtlich und steuerberater-freundlich.
            </p>
            <Button 
              onClick={handleStartTrial}
              size="lg"
              className="bg-white text-[#1e3a5f] hover:bg-white/90 text-lg px-8"
            >
              30 Tage kostenlos testen
            </Button>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-8">
            Die Buchhaltungs-Herausforderung für Fahrlehrer
          </h2>
          <p className="text-lg text-slate-700 mb-6 leading-relaxed">
            Als selbstständiger Fahrlehrer müssen Sie nicht nur gut unterrichten – Sie müssen auch Ihre Finanzen im Griff haben. Abos verkaufen, Zahlungen tracken, Ausgaben erfassen und am Ende des Jahres alles für die Steuer vorbereiten. Ohne System wird das schnell chaotisch.
          </p>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <h3 className="font-semibold text-red-900 mb-4">❌ Typische Probleme ohne digitale Buchhaltung</h3>
              <ul className="space-y-2 text-slate-700">
                <li>• Unübersichtliche Excel-Listen</li>
                <li>• Vergessene Zahlungen und offene Rechnungen</li>
                <li>• Mühsame Abo-Verwaltung</li>
                <li>• Fehlende Übersicht über Einnahmen/Ausgaben</li>
                <li>• Stunden Arbeit für die Steuererklärung</li>
              </ul>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <h3 className="font-semibold text-green-900 mb-4">✅ Mit digitaler Buchhaltung</h3>
              <ul className="space-y-2 text-slate-700">
                <li>• Alles zentral und übersichtlich</li>
                <li>• Automatische Zahlungsverfolgung</li>
                <li>• Einfache Abo- und Rechnungsverwaltung</li>
                <li>• Monatliche Geschäftsübersichten</li>
                <li>• Export für Steuerberater mit einem Klick</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Funktionen */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-12 text-center">
            Buchhaltungs-Funktionen für Fahrschulen
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Abo-Verwaltung</h3>
              </div>
              <p className="text-slate-600 leading-relaxed mb-4">
                Verkaufen Sie Ihren Schülern Fahrtstunden-Abos (5er, 10er, 20er etc.) und verwalten Sie diese digital. Die Software zeigt automatisch an, wie viele Lektionen noch offen sind. Bei jeder gefahrenen Lektion wird das Abo automatisch reduziert.
              </p>
              <p className="text-slate-600 leading-relaxed">
                So behalten Sie und Ihre Schüler immer den Überblick über verfügbare Lektionen.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Rechnungen erstellen</h3>
              </div>
              <p className="text-slate-600 leading-relaxed mb-4">
                Erstellen Sie professionelle Rechnungen für Ihre Schüler – inklusive QR-Code für einfaches Bezahlen. Die Rechnung wird automatisch als PDF generiert und kann per E-Mail versendet oder ausgedruckt werden.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Alle Rechnungen werden zentral gespeichert und sind jederzeit abrufbar.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Zahlungen tracken</h3>
              </div>
              <p className="text-slate-600 leading-relaxed mb-4">
                Erfassen Sie eingehende Zahlungen und sehen Sie auf einen Blick, welche Schüler noch bezahlen müssen. Die Software zeigt den aktuellen Saldo jedes Schülers an – positiv bei Guthaben, negativ bei offenen Beträgen.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Nie wieder vergessene Zahlungen oder mühsame Nachverfolgung.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <PieChart className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Geschäftsbilanz</h3>
              </div>
              <p className="text-slate-600 leading-relaxed mb-4">
                Erfassen Sie Ihre Einnahmen (Zahlungen von Schülern) und Ausgaben (Tanken, Versicherung, Material etc.). Die Software berechnet automatisch Ihre monatliche und jährliche Geschäftsbilanz.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Perfekt für die Übersicht und die Steuererklärung.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-8">
            So funktioniert die Buchhaltung in der Praxis
          </h2>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                1
              </div>
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Abo verkaufen & Rechnung erstellen</h3>
                <p className="text-slate-600 leading-relaxed">
                  Ihr Schüler kauft ein 10er-Abo? Erfassen Sie das Abo in der Software und erstellen Sie automatisch eine Rechnung. Die Rechnung wird per E-Mail versendet oder ausgedruckt.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                2
              </div>
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Zahlung erfassen</h3>
                <p className="text-slate-600 leading-relaxed">
                  Sobald die Zahlung eingeht, erfassen Sie diese in der Software. Der Saldo des Schülers wird automatisch aktualisiert und die Rechnung als "bezahlt" markiert.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                3
              </div>
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Fahrstunden verbuchen</h3>
                <p className="text-slate-600 leading-relaxed">
                  Nach jeder Fahrstunde wird automatisch eine Lektion vom Abo abgezogen. So sehen Sie und Ihr Schüler immer, wie viele Lektionen noch verfügbar sind.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                4
              </div>
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Monatliche Übersicht & Export</h3>
                <p className="text-slate-600 leading-relaxed">
                  Am Ende des Monats generieren Sie eine Geschäftsbilanz: Einnahmen, Ausgaben und Gewinn auf einen Blick. Exportieren Sie die Daten für Ihren Steuerberater.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vorteile */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-12 text-center">
            Warum digitale Buchhaltung für Fahrlehrer sinnvoll ist
          </h2>
          <div className="space-y-4">
            <div className="flex items-start gap-4 bg-white p-6 rounded-xl border border-slate-200">
              <Check className="w-6 h-6 text-[#1e3a5f] flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Zeit sparen</h3>
                <p className="text-slate-600">Keine mühsame Excel-Arbeit mehr. Rechnungen, Zahlungen und Übersichten werden automatisch generiert.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 bg-white p-6 rounded-xl border border-slate-200">
              <Check className="w-6 h-6 text-[#1e3a5f] flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Fehler vermeiden</h3>
                <p className="text-slate-600">Keine vergessenen Zahlungen oder falsch berechneten Abos. Die Software rechnet automatisch und korrekt.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 bg-white p-6 rounded-xl border border-slate-200">
              <Check className="w-6 h-6 text-[#1e3a5f] flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Steuer-Vorbereitung</h3>
                <p className="text-slate-600">Alle Einnahmen und Ausgaben sind sauber dokumentiert. Export für den Steuerberater mit einem Klick.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 bg-white p-6 rounded-xl border border-slate-200">
              <Check className="w-6 h-6 text-[#1e3a5f] flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Professioneller Eindruck</h3>
                <p className="text-slate-600">Professionelle Rechnungen mit QR-Code und saubere Buchhaltung machen Eindruck bei Ihren Schülern.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-[#1e3a5f] to-[#2c5282] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Vereinfachen Sie Ihre Fahrschul-Buchhaltung
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Testen Sie FahrschulPro 30 Tage kostenlos und erleben Sie, wie einfach Buchhaltung sein kann.
          </p>
          <Button 
            onClick={handleStartTrial}
            size="lg"
            className="bg-white text-[#1e3a5f] hover:bg-white/90 text-lg px-8"
          >
            Jetzt kostenlos starten
          </Button>
          <p className="text-sm text-white/70 mt-4">
            Keine Kreditkarte erforderlich • Jederzeit kündbar • Support auf Deutsch
          </p>
        </div>
      </section>
    </div>
  );
}