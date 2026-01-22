import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Check, Clock, TrendingUp, Shield, Smartphone } from 'lucide-react';

export default function FahrlehrerSoftware() {
  useEffect(() => {
    document.title = 'Fahrlehrer Software Schweiz - Professionelles Tool für Fahrlehrer | FahrschulPro';
    const metaDescription = document.querySelector('meta[name="description"]') || document.createElement('meta');
    metaDescription.name = 'description';
    metaDescription.content = 'Professionelle Fahrlehrer Software für die Schweiz. Schüler verwalten, Termine planen, Fortschritt tracken. Speziell für selbstständige Fahrlehrer entwickelt.';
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
              Fahrlehrer Software – Das professionelle Tool für selbstständige Fahrlehrer in der Schweiz
            </h1>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              Als selbstständiger Fahrlehrer haben Sie viele Aufgaben: Schüler betreuen, Fahrstunden geben, Termine koordinieren und die Verwaltung im Griff behalten. FahrschulPro ist die Software, die Ihnen den Alltag erleichtert – entwickelt von Fahrlehrern für Fahrlehrer.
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

      {/* Problem Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-8 text-center">
            Die täglichen Herausforderungen eines Fahrlehrers
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold text-[#1e3a5f] mb-3">⏰ Zu wenig Zeit</h3>
              <p className="text-slate-600">
                Zwischen Fahrstunden bleibt kaum Zeit für Administration. Notizen, Dokumente und Termine müssen schnell verwaltet werden.
              </p>
            </div>
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold text-[#1e3a5f] mb-3">📋 Papier-Chaos</h3>
              <p className="text-slate-600">
                Ausbildungskarten, Lernfahrausweise und Notizen auf Papier gehen verloren oder sind nicht griffbereit, wenn man sie braucht.
              </p>
            </div>
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold text-[#1e3a5f] mb-3">💰 Buchhaltung</h3>
              <p className="text-slate-600">
                Abos, Rechnungen und Zahlungen im Blick behalten ist mühsam – besonders wenn alles in Excel-Listen verstreut ist.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Lösung Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-8 text-center">
            Die Lösung: Eine professionelle Fahrlehrer Software
          </h2>
          <p className="text-lg text-slate-700 text-center max-w-3xl mx-auto mb-12 leading-relaxed">
            FahrschulPro ist mehr als eine Software – es ist Ihr digitaler Assistent im Fahrlehreralltag. Sie sparen täglich Zeit, arbeiten professioneller und behalten immer den Überblick. Alles läuft digital, sicher und auf allen Geräten synchronisiert.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Clock className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#1e3a5f] mb-3">Mehr Zeit für Ihre Schüler</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Weniger Administration bedeutet mehr Zeit für das, was wirklich zählt: Die Ausbildung Ihrer Fahrschüler. Notizen und Bewertungen erfassen Sie in Sekunden – direkt nach der Fahrstunde.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#1e3a5f] mb-3">Professioneller Auftritt</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Beeindrucken Sie Ihre Fahrschüler mit digitalen Ausbildungskarten, automatischen Erinnerungen und professioneller Organisation. Das schafft Vertrauen.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Shield className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#1e3a5f] mb-3">Datenschutz & Sicherheit</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Ihre Schülerdaten sind in der Schweiz gehostet und DSGVO-konform geschützt. Automatische Backups sorgen dafür, dass nie etwas verloren geht.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Smartphone className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#1e3a5f] mb-3">Immer & überall</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Ob im Büro, unterwegs oder im Auto – Ihre Fahrschul-Daten sind auf allen Geräten synchron. Smartphone, Tablet oder Computer – Sie entscheiden.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Funktionen für Fahrlehrer */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-8">
            Was macht FahrschulPro zur idealen Fahrlehrer Software?
          </h2>
          <div className="space-y-4">
            <div className="flex items-start gap-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
              <Check className="w-6 h-6 text-[#1e3a5f] flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Schülerverwaltung auf Profi-Niveau</h3>
                <p className="text-slate-600">Alle Schülerinformationen zentral: Kontaktdaten, Lernfahrausweis, Fortschritt, Dokumente, Zahlungen und Notizen – alles an einem Ort.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
              <Check className="w-6 h-6 text-[#1e3a5f] flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Intelligente Terminplanung</h3>
                <p className="text-slate-600">Fahrstunden planen per Klick, Doppelbuchungen vermeiden und automatische Erinnerungen an Schüler versenden.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
              <Check className="w-6 h-6 text-[#1e3a5f] flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Digitale Ausbildungskarten</h3>
                <p className="text-slate-600">Manöver-Bewertungen erfassen, Lernfortschritt dokumentieren und Prüfungsvorbereitung professionell begleiten.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
              <Check className="w-6 h-6 text-[#1e3a5f] flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Einfache Buchhaltung</h3>
                <p className="text-slate-600">Abos verwalten, Rechnungen erstellen, Zahlungen tracken und monatliche Übersichten für die Steuer exportieren.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
              <Check className="w-6 h-6 text-[#1e3a5f] flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Swiss Made & Support auf Deutsch</h3>
                <p className="text-slate-600">Entwickelt in der Schweiz, gehostet in der Schweiz. Persönlicher Support von Schweizer Fahrlehrer-Experten.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials / Social Proof */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-8 text-center">
            Das sagen Schweizer Fahrlehrer über FahrschulPro
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
              <p className="text-slate-600 italic mb-4">
                "Seit ich FahrschulPro nutze, spare ich täglich mindestens 30 Minuten. Die Software ist intuitiv und macht meinen Alltag so viel einfacher."
              </p>
              <p className="text-sm text-slate-500">— Marco, Fahrlehrer in Zürich</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
              <p className="text-slate-600 italic mb-4">
                "Endlich keine Zettelwirtschaft mehr! Alles ist digital und ich habe von überall Zugriff. Meine Schüler sind auch beeindruckt."
              </p>
              <p className="text-sm text-slate-500">— Sandra, Fahrlehrerin in Bern</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
              <p className="text-slate-600 italic mb-4">
                "Der Support ist top und die Software wird ständig besser. Ich kann FahrschulPro jedem Kollegen empfehlen."
              </p>
              <p className="text-sm text-slate-500">— Thomas, Fahrlehrer in Basel</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-[#1e3a5f] to-[#2c5282] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Werden Sie zum digitalen Fahrlehrer
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Starten Sie Ihre 30-tägige kostenlose Testphase. Keine Kreditkarte erforderlich.
          </p>
          <Button 
            onClick={handleStartTrial}
            size="lg"
            className="bg-white text-[#1e3a5f] hover:bg-white/90 text-lg px-8"
          >
            Jetzt kostenlos testen
          </Button>
          <p className="text-sm text-white/70 mt-4">
            Nur CHF 19.90/Monat • Jederzeit kündbar • Support auf Deutsch
          </p>
        </div>
      </section>
    </div>
  );
}