import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { X, Check } from 'lucide-react';

export default function PapierVsDigital() {
  useEffect(() => {
    document.title = 'Papier vs. digitale Fahrschulverwaltung – ein Vergleich | FahrschulPro';
    const metaDescription = document.querySelector('meta[name="description"]') || document.createElement('meta');
    metaDescription.name = 'description';
    metaDescription.content = 'Papier oder digital? Der direkte Vergleich für Schweizer Fahrlehrer. Vor- und Nachteile, Kosten und Zeitersparnis im Detail.';
    if (!document.querySelector('meta[name="description"]')) document.head.appendChild(metaDescription);
  }, []);

  const handleStartTrial = () => {
    base44.auth.redirectToLogin('/Dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="bg-[#1e3a5f] border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <a href="/" className="text-2xl font-bold text-white">
            Fahrschul<span className="text-blue-300">Pro</span>
          </a>
        </div>
      </header>

      {/* Article Header */}
      <section className="bg-gradient-to-br from-[#1e3a5f] to-[#2c5282] text-white py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-sm text-blue-300 mb-4">Ratgeber • 7 Min. Lesezeit</div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Papier vs. digitale Fahrschulverwaltung – ein direkter Vergleich
          </h1>
          <p className="text-xl text-white/90 leading-relaxed">
            Papierkalender oder digitale Software? Diese Frage stellen sich viele Fahrlehrer in der Schweiz. Wir vergleichen beide Ansätze ehrlich – mit allen Vor- und Nachteilen, Kosten und Zeitaufwand.
          </p>
        </div>
      </section>

      {/* Content */}
      <article className="max-w-4xl mx-auto px-4 py-16">
        <div className="prose prose-lg max-w-none">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-6">Die Ausgangslage: Zwei Welten treffen aufeinander</h2>
          <p className="text-slate-700 leading-relaxed mb-6">
            Die Fahrschulbranche steht vor einer Weggabelung: Bleibe ich bei bewährten Papier-Methoden oder wage ich den Sprung ins Digitale? Beide Ansätze haben ihre Berechtigung – doch welcher ist 2025 zeitgemäss und effizient?
          </p>

          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-8 mt-12">Der direkte Vergleich</h2>

          {/* Comparison Table */}
          <div className="my-8 overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-4 text-left font-semibold text-[#1e3a5f]">Kriterium</th>
                  <th className="border border-slate-300 p-4 text-center font-semibold text-red-600">📋 Papier</th>
                  <th className="border border-slate-300 p-4 text-center font-semibold text-green-600">💻 Digital</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-300 p-4 font-medium">Einrichtungszeit</td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5 text-green-600" /> Sofort
                    </span>
                  </td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5 text-green-600" /> 5 Minuten
                    </span>
                  </td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="border border-slate-300 p-4 font-medium">Zeitaufwand täglich</td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <X className="w-5 h-5 text-red-600" /> 30-60 Min.
                    </span>
                  </td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5 text-green-600" /> 5-10 Min.
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 p-4 font-medium">Kosten pro Monat</td>
                  <td className="border border-slate-300 p-4 text-center">CHF 0-20</td>
                  <td className="border border-slate-300 p-4 text-center">CHF 19.90</td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="border border-slate-300 p-4 font-medium">Datensicherheit</td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <X className="w-5 h-5 text-red-600" /> Verlustrisiko
                    </span>
                  </td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5 text-green-600" /> Automatisch gesichert
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 p-4 font-medium">Zugriff unterwegs</td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <X className="w-5 h-5 text-red-600" /> Nur vor Ort
                    </span>
                  </td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5 text-green-600" /> Überall
                    </span>
                  </td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="border border-slate-300 p-4 font-medium">Automatische Erinnerungen</td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <X className="w-5 h-5 text-red-600" /> Nein
                    </span>
                  </td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5 text-green-600" /> Ja
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 p-4 font-medium">Geschäftsübersichten</td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <X className="w-5 h-5 text-red-600" /> Manuell
                    </span>
                  </td>
                  <td className="border border-slate-300 p-4 text-center">
                    <span className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5 text-green-600" /> Automatisch
                    </span>
                  </td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="border border-slate-300 p-4 font-medium">Professionalität</td>
                  <td className="border border-slate-300 p-4 text-center">⭐⭐</td>
                  <td className="border border-slate-300 p-4 text-center">⭐⭐⭐⭐⭐</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-6 mt-12">Die Wahrheit über Papier-Verwaltung</h2>
          <p className="text-slate-700 leading-relaxed mb-6">
            Papier und Stift haben ihren Charme – keine Frage. Für viele Fahrlehrer fühlt es sich vertraut an, Termine im Kalender einzutragen und Notizen auf Karteikarten zu machen. Doch die Realität zeigt: Diese Methode kostet täglich wertvolle Zeit.
          </p>

          <div className="bg-red-50 border-l-4 border-red-600 p-6 my-8 rounded-r-lg">
            <h3 className="font-bold text-lg text-red-900 mb-3">❌ Typische Probleme mit Papier</h3>
            <ul className="space-y-2 text-slate-700">
              <li>• <strong>Verlust:</strong> Zettel gehen verloren, Notizen werden unleserlich</li>
              <li>• <strong>Doppelbuchungen:</strong> Termine überschneiden sich, weil die Übersicht fehlt</li>
              <li>• <strong>Kein Backup:</strong> Bei Verlust oder Beschädigung sind alle Daten weg</li>
              <li>• <strong>Zeitaufwand:</strong> Manuelles Erfassen, Übertragen und Zusammensuchen dauert lange</li>
              <li>• <strong>Unprofessionell:</strong> Fahrschüler erwarten heute digitale Kommunikation</li>
            </ul>
          </div>

          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-6 mt-12">Die Vorteile digitaler Verwaltung</h2>
          <p className="text-slate-700 leading-relaxed mb-6">
            Digitale Fahrschul Software löst diese Probleme – und bringt zahlreiche Zusatzfunktionen mit. Der Einstieg ist einfacher als viele denken, und die Zeitersparnis macht sich sofort bemerkbar.
          </p>

          <div className="bg-green-50 border-l-4 border-green-600 p-6 my-8 rounded-r-lg">
            <h3 className="font-bold text-lg text-green-900 mb-3">✅ Vorteile digitaler Fahrschul Software</h3>
            <ul className="space-y-2 text-slate-700">
              <li>• <strong>Zeitersparnis:</strong> 5-8 Stunden pro Woche weniger Administration</li>
              <li>• <strong>Überall verfügbar:</strong> Am Computer, Tablet und Smartphone – immer dabei</li>
              <li>• <strong>Automatische Backups:</strong> Ihre Daten sind sicher und gehen nie verloren</li>
              <li>• <strong>Professionell:</strong> Automatische Erinnerungen und strukturierte Verwaltung</li>
              <li>• <strong>Übersicht:</strong> Alle Informationen auf einen Blick – keine Sucherei mehr</li>
            </ul>
          </div>

          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-6 mt-12">Kostenrechnung: Lohnt sich der Umstieg?</h2>
          <p className="text-slate-700 leading-relaxed mb-6">
            Die Investition in digitale Software erscheint auf den ersten Blick als zusätzliche Ausgabe. Doch rechnet man die Zeitersparnis und gestiegene Professionalität ein, lohnt sich der Umstieg bereits nach wenigen Wochen.
          </p>

          <div className="bg-slate-100 rounded-xl p-6 my-8">
            <h3 className="font-bold text-lg text-[#1e3a5f] mb-4">Beispielrechnung für einen Fahrlehrer</h3>
            <div className="space-y-3 text-slate-700">
              <p><strong>Zeitersparnis pro Woche:</strong> 6 Stunden</p>
              <p><strong>Stundensatz Fahrlehrer:</strong> CHF 85</p>
              <p><strong>Gewonnene Zeit pro Monat:</strong> 24 Stunden</p>
              <p><strong>Möglicher Mehrwert:</strong> CHF 2'040 (24 × 85)</p>
              <p><strong>Kosten Software:</strong> CHF 19.90</p>
              <p className="text-green-600 font-bold text-xl pt-4 border-t border-slate-300">
                → Effektiver Nutzen: CHF 2'020 pro Monat
              </p>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-6 mt-12">Fazit: Digital ist die Zukunft</h2>
          <p className="text-slate-700 leading-relaxed mb-6">
            Der Vergleich zeigt deutlich: Papier mag nostalgisch sein, aber es ist ineffizient. Digitale Fahrschul Software spart Zeit, erhöht die Professionalität und macht das Leben als Fahrlehrer einfacher. Die Umstellung ist unkompliziert und die Vorteile überwiegen klar.
          </p>
          <p className="text-slate-700 leading-relaxed mb-6">
            Wer 2025 wettbewerbsfähig bleiben will, kommt an digitaler Verwaltung nicht vorbei. Die gute Nachricht: Mit modernen Tools wie <a href="/" className="text-[#1e3a5f] font-semibold hover:underline">FahrschulPro</a> ist der Umstieg in wenigen Minuten geschafft.
          </p>

          <div className="bg-gradient-to-br from-[#1e3a5f] to-[#2c5282] rounded-2xl p-8 my-12 text-white text-center">
            <h3 className="text-2xl font-bold mb-4">Probieren Sie es selbst aus</h3>
            <p className="text-white/90 mb-6">
              Testen Sie FahrschulPro 30 Tage kostenlos und erleben Sie den Unterschied zwischen Papier und digital.
            </p>
            <Button 
              onClick={handleStartTrial}
              size="lg"
              className="bg-white text-[#1e3a5f] hover:bg-white/90 text-lg px-8"
            >
              Jetzt kostenlos testen
            </Button>
          </div>
        </div>

        {/* Related Articles */}
        <div className="mt-16 pt-8 border-t border-slate-200">
          <h3 className="text-2xl font-bold text-[#1e3a5f] mb-6">Weitere hilfreiche Artikel</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <a href="/warum-fahrschul-software-2025" className="bg-slate-50 rounded-xl p-6 hover:shadow-lg transition border border-slate-200">
              <h4 className="font-semibold text-lg text-[#1e3a5f] mb-2">Warum digitale Fahrschul Software 2025 unverzichtbar ist</h4>
              <p className="text-slate-600 text-sm">Die 5 wichtigsten Gründe für den Umstieg auf digitale Fahrschulverwaltung.</p>
            </a>
            <a href="/fahrschule-terminverwaltung" className="bg-slate-50 rounded-xl p-6 hover:shadow-lg transition border border-slate-200">
              <h4 className="font-semibold text-lg text-[#1e3a5f] mb-2">Terminverwaltung für Fahrschulen</h4>
              <p className="text-slate-600 text-sm">So funktioniert effiziente Terminplanung mit digitalen Tools.</p>
            </a>
          </div>
        </div>
      </article>

      {/* Footer */}
      <footer className="bg-[#152a45] py-8 mt-16">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <a href="/" className="text-white font-bold text-xl">
            Fahrschul<span className="text-blue-300">Pro</span>
          </a>
          <p className="text-white/50 text-sm mt-4">© 2025 FahrschulPro. Swiss Made Software.</p>
        </div>
      </footer>
    </div>
  );
}