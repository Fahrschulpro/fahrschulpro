import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Check, ArrowRight, Users, Calendar, Award, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function FahrschulSoftwareSchweiz() {
  useEffect(() => {
    document.title = 'Fahrschul Software Schweiz - Digitale Verwaltung für Fahrlehrer | FahrschulPro';
    const metaDescription = document.querySelector('meta[name="description"]') || document.createElement('meta');
    metaDescription.name = 'description';
    metaDescription.content = 'Führende Fahrschul Software in der Schweiz. Schülerverwaltung, Terminkalender, Ausbildungskarten & Buchhaltung. Swiss Made. Jetzt 30 Tage kostenlos testen!';
    if (!document.querySelector('meta[name="description"]')) document.head.appendChild(metaDescription);
  }, []);

  const handleStartTrial = () => {
    base44.auth.redirectToLogin('/Dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#1e3a5f] to-[#2c5282] text-white py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Fahrschul Software Schweiz – Die digitale Lösung für moderne Fahrlehrer
            </h1>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              FahrschulPro ist die führende Fahrschul-Verwaltungssoftware in der Schweiz. Speziell entwickelt für Schweizer Fahrlehrer und Fahrschulen – mit Schülerverwaltung, Terminkalender, digitalen Ausbildungskarten und Buchhaltung. Swiss Made, DSGVO-konform und auf allen Geräten nutzbar.
            </p>
            <div className="flex gap-4">
              <Button 
                onClick={handleStartTrial}
                size="lg"
                className="bg-white text-[#1e3a5f] hover:bg-white/90 text-lg px-8"
              >
                30 Tage kostenlos testen
              </Button>
              <Button 
                variant="outline"
                size="lg"
                className="border-2 border-white text-white hover:bg-white/10"
                onClick={() => window.location.href = '#funktionen'}
              >
                Mehr erfahren
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Warum Fahrschul Software Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-6">
            Warum brauchen Schweizer Fahrlehrer eine professionelle Fahrschul Software?
          </h2>
          <div className="prose max-w-none text-slate-700 leading-relaxed space-y-4">
            <p className="text-lg">
              Der Alltag von Fahrlehrern in der Schweiz ist anspruchsvoll: Schüler koordinieren, Fahrstunden planen, Ausbildung dokumentieren und die Buchhaltung im Blick behalten. Ohne digitale Unterstützung wird diese Verwaltung schnell unübersichtlich und zeitraubend.
            </p>
            <p className="text-lg">
              Eine moderne <strong>Fahrschul Software wie FahrschulPro</strong> bringt Ordnung in den Fahrschul-Alltag. Sie ersetzt Papier, Excel-Listen und handgeschriebene Notizen durch eine zentrale, digitale Plattform. Das Ergebnis: Mehr Zeit für das Wesentliche – die Ausbildung Ihrer Fahrschüler.
            </p>
            <p className="text-lg">
              FahrschulPro wurde von Schweizer Fahrlehrern für Schweizer Fahrlehrer entwickelt. Die Software ist perfekt auf die Anforderungen des Schweizer Marktes zugeschnitten: Schweizer Währung (CHF), deutsche Sprache, Schweizer Datenschutz und lokaler Support.
            </p>
          </div>
        </div>
      </section>

      {/* Funktionen Section */}
      <section id="funktionen" className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] text-center mb-12">
            Die wichtigsten Funktionen einer Fahrschul Software
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-[#1e3a5f] rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Digitale Schülerverwaltung</h3>
              </div>
              <p className="text-slate-600 mb-4 leading-relaxed">
                Alle Schülerdaten zentral verwalten: Kontakte, Lernfahrausweis, Fortschritt, Dokumente und Zahlungen. Kein Papierkram mehr – alles digital an einem Ort.
              </p>
              <Link to={createPageUrl('Landing')} className="text-[#1e3a5f] font-medium hover:underline flex items-center gap-2">
                Mehr zur Schülerverwaltung <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-[#1e3a5f] rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Terminverwaltung & Kalender</h3>
              </div>
              <p className="text-slate-600 mb-4 leading-relaxed">
                Fahrstunden planen, Termine koordinieren und Doppelbuchungen vermeiden. Der intelligente Kalender funktioniert auf allen Geräten.
              </p>
              <Link to={createPageUrl('Landing')} className="text-[#1e3a5f] font-medium hover:underline flex items-center gap-2">
                Mehr zur Terminverwaltung <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-[#1e3a5f] rounded-xl flex items-center justify-center">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Digitale Ausbildungskarten</h3>
              </div>
              <p className="text-slate-600 mb-4 leading-relaxed">
                Manöver-Bewertungen digital erfassen, Lernfortschritt tracken und Schüler gezielt auf die Prüfung vorbereiten. Professionell und zeitsparend.
              </p>
              <Link to={createPageUrl('Landing')} className="text-[#1e3a5f] font-medium hover:underline flex items-center gap-2">
                Mehr zu Ausbildungskarten <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-[#1e3a5f] rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Buchhaltung & Abrechnung</h3>
              </div>
              <p className="text-slate-600 mb-4 leading-relaxed">
                Einnahmen und Ausgaben erfassen, Abos verwalten, Rechnungen erstellen. Einfache Buchhaltung für Schweizer Fahrschulen.
              </p>
              <Link to={createPageUrl('Landing')} className="text-[#1e3a5f] font-medium hover:underline flex items-center gap-2">
                Mehr zur Buchhaltung <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Vorteile Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] text-center mb-12">
            Vorteile von FahrschulPro – Fahrschul Software aus der Schweiz
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl mb-4">🇨🇭</div>
              <h3 className="text-xl font-semibold text-[#1e3a5f] mb-3">Swiss Made</h3>
              <p className="text-slate-600">
                Entwickelt in der Schweiz, gehostet in der Schweiz. Schweizer Datenschutz und Support auf Deutsch.
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold text-[#1e3a5f] mb-3">Sofort einsatzbereit</h3>
              <p className="text-slate-600">
                Keine Installation, keine Schulung nötig. In 5 Minuten startklar und direkt produktiv arbeiten.
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-xl font-semibold text-[#1e3a5f] mb-3">Überall verfügbar</h3>
              <p className="text-slate-600">
                Auf Computer, Tablet und Smartphone. Im Büro, unterwegs oder im Auto – immer dabei.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Für wen Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-6">
            Für welche Fahrschulen ist FahrschulPro geeignet?
          </h2>
          <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
            <p className="text-lg text-slate-700 mb-4 leading-relaxed">
              FahrschulPro ist die ideale Lösung für selbstständige Fahrlehrer und kleine bis mittlere Fahrschulen in der Schweiz. Ob Sie alleine arbeiten oder ein Team von mehreren Fahrlehrern führen – die Software passt sich Ihren Bedürfnissen an.
            </p>
            <p className="text-lg text-slate-700 mb-4 leading-relaxed">
              <strong>Regionale Abdeckung:</strong> FahrschulPro wird von Fahrlehrern in der ganzen Schweiz genutzt – in Zürich, Bern, Basel, Luzern, St. Gallen, Winterthur, Thurgau, Aargau und vielen weiteren Regionen.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-[#1e3a5f] flex-shrink-0 mt-1" />
                <span className="text-slate-700">Selbstständige Fahrlehrer mit eigenem Schülerstamm</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-[#1e3a5f] flex-shrink-0 mt-1" />
                <span className="text-slate-700">Kleine und mittlere Fahrschulen mit mehreren Fahrlehrern</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-[#1e3a5f] flex-shrink-0 mt-1" />
                <span className="text-slate-700">Fahrlehrer, die von Papier auf digital umsteigen wollen</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-[#1e3a5f] flex-shrink-0 mt-1" />
                <span className="text-slate-700">Fahrschulen, die Zeit sparen und effizienter arbeiten möchten</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-[#1e3a5f] to-[#2c5282] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Bereit für die digitale Fahrschule?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Testen Sie FahrschulPro 30 Tage kostenlos. Keine Zahlungsdaten erforderlich.
          </p>
          <Button 
            onClick={handleStartTrial}
            size="lg"
            className="bg-white text-[#1e3a5f] hover:bg-white/90 text-lg px-8"
          >
            Jetzt kostenlos starten
          </Button>
          <p className="text-sm text-white/70 mt-4">
            Nur CHF 19.90/Monat nach der Testphase • Jederzeit kündbar
          </p>
        </div>
      </section>
    </div>
  );
}