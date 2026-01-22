import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Check, Calendar, Clock, Bell, Smartphone, Users } from 'lucide-react';

export default function FahrschuleTerminverwaltung() {
  useEffect(() => {
    document.title = 'Fahrschule Terminverwaltung - Digitaler Kalender für Fahrlehrer | FahrschulPro';
    const metaDescription = document.querySelector('meta[name="description"]') || document.createElement('meta');
    metaDescription.name = 'description';
    metaDescription.content = 'Professionelle Terminverwaltung für Fahrschulen. Fahrstunden planen, Doppelbuchungen vermeiden, automatische Erinnerungen. Digitaler Kalender für Schweizer Fahrlehrer.';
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
              Fahrschule Terminverwaltung – Der intelligente Kalender für Ihre Fahrstunden
            </h1>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              Schluss mit Doppelbuchungen und vergessenen Terminen. Die FahrschulPro Terminverwaltung bringt Ordnung in Ihren Fahrschul-Alltag. Planen Sie Fahrstunden effizient, versenden Sie automatische Erinnerungen und behalten Sie jederzeit den Überblick – auf allen Geräten.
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
            Die Herausforderung: Terminplanung im Fahrschul-Alltag
          </h2>
          <p className="text-lg text-slate-700 mb-6 leading-relaxed">
            Als Fahrlehrer jonglieren Sie täglich mit Dutzenden von Terminen: Fahrstunden, Prüfungstermine, Theoriestunden und administrative Aufgaben. Ohne eine professionelle Terminverwaltung wird dieser Alltag schnell chaotisch.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <h3 className="font-semibold text-red-900 mb-3">❌ Typische Probleme ohne digitale Terminverwaltung</h3>
              <ul className="space-y-2 text-slate-700">
                <li>• Doppelbuchungen und Terminkonflikte</li>
                <li>• Vergessene Fahrstunden und No-Shows</li>
                <li>• Mühsame Terminabsprachen per Telefon</li>
                <li>• Unübersichtliche Papier-Kalender</li>
                <li>• Keine Erinnerungen an Schüler</li>
              </ul>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <h3 className="font-semibold text-green-900 mb-3">✅ Mit digitaler Terminverwaltung</h3>
              <ul className="space-y-2 text-slate-700">
                <li>• Keine Doppelbuchungen mehr</li>
                <li>• Automatische Erinnerungen an Schüler</li>
                <li>• Schnelle Terminvergabe per Klick</li>
                <li>• Übersichtlicher Wochenkalender</li>
                <li>• Zugriff von überall (Handy, Tablet, PC)</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Funktionen */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-12 text-center">
            Funktionen der FahrschulPro Terminverwaltung
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Übersichtlicher Wochenkalender</h3>
              </div>
              <p className="text-slate-600 leading-relaxed mb-4">
                Sehen Sie alle Fahrstunden der Woche auf einen Blick. Die Wochenansicht zeigt Ihnen, wann Sie verfügbar sind und wo noch Lücken im Terminplan bestehen. Perfekt für die schnelle Terminvergabe.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Jeder Termin zeigt Schülername, Uhrzeit, Dauer und Treffpunkt. Farbcodierung nach Status: geplant, abgeschlossen oder abgesagt.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Schnelle Terminvergabe</h3>
              </div>
              <p className="text-slate-600 leading-relaxed mb-4">
                Neue Fahrstunde eintragen? Ein Klick auf den gewünschten Tag und die Uhrzeit – fertig. Wählen Sie den Schüler aus, legen Sie Dauer und Typ fest und speichern Sie den Termin. Das Ganze dauert keine 30 Sekunden.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Die Software verhindert automatisch Doppelbuchungen und warnt Sie, wenn sich Termine überschneiden.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Bell className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Automatische Erinnerungen</h3>
              </div>
              <p className="text-slate-600 leading-relaxed mb-4">
                Schüler vergessen Termine? Nicht mehr mit FahrschulPro. Die Software versendet automatisch E-Mail-Erinnerungen an Ihre Fahrschüler. Das reduziert No-Shows und macht Sie professioneller.
              </p>
              <p className="text-slate-600 leading-relaxed">
                In der Erinnerung stehen Datum, Uhrzeit, Dauer und Treffpunkt – alles, was der Schüler wissen muss.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <Smartphone className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-[#1e3a5f]">Überall verfügbar</h3>
              </div>
              <p className="text-slate-600 leading-relaxed mb-4">
                Ihr Terminkalender ist auf allen Geräten synchron. Prüfen Sie Termine am Handy, tragen Sie neue Fahrstunden am Tablet ein oder drucken Sie die Wochenübersicht am Computer aus.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Egal wo Sie sind – Ihr Kalender ist immer dabei. Auch offline können Sie Termine eintragen.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-8">
            So funktioniert die Terminverwaltung in der Praxis
          </h2>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                1
              </div>
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Termin eintragen</h3>
                <p className="text-slate-600 leading-relaxed">
                  Klicken Sie auf einen freien Zeitslot im Kalender. Wählen Sie den Schüler aus, legen Sie Dauer, Typ (normal, Autobahn, Prüfung etc.) und Treffpunkt fest. Speichern – fertig.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                2
              </div>
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Automatische Erinnerung</h3>
                <p className="text-slate-600 leading-relaxed">
                  Ihr Schüler erhält automatisch eine E-Mail mit allen Details zur Fahrstunde. Das reduziert No-Shows und macht Sie professioneller.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                3
              </div>
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Fahrstunde durchführen</h3>
                <p className="text-slate-600 leading-relaxed">
                  Nach der Fahrstunde können Sie direkt Notizen erfassen, Manöver bewerten und den Status auf "abgeschlossen" setzen. Alles in der App – keine Zettelwirtschaft.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                4
              </div>
              <div>
                <h3 className="font-semibold text-lg text-[#1e3a5f] mb-2">Zeiterfassung & Auswertung</h3>
                <p className="text-slate-600 leading-relaxed">
                  Am Ende der Woche oder des Monats sehen Sie auf einen Blick, wie viele Fahrstunden Sie gegeben haben. Perfekt für die Abrechnung und Planung.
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
            Warum digitale Terminverwaltung für Fahrschulen unverzichtbar ist
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200 text-center">
              <div className="text-4xl mb-4">⏱️</div>
              <h3 className="font-semibold text-lg text-[#1e3a5f] mb-3">Zeit sparen</h3>
              <p className="text-slate-600">
                Keine mühsame Terminabsprache mehr per Telefon. Termine werden in Sekunden eingetragen und automatisch bestätigt.
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200 text-center">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="font-semibold text-lg text-[#1e3a5f] mb-3">Keine Fehler</h3>
              <p className="text-slate-600">
                Doppelbuchungen gehören der Vergangenheit an. Die Software prüft automatisch, ob Zeitslots frei sind.
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200 text-center">
              <div className="text-4xl mb-4">💼</div>
              <h3 className="font-semibold text-lg text-[#1e3a5f] mb-3">Professionell</h3>
              <p className="text-slate-600">
                Automatische Erinnerungen, strukturierte Terminplanung und immer den Überblick – das macht Eindruck bei Ihren Schülern.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-[#1e3a5f] to-[#2c5282] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Bringen Sie Ordnung in Ihre Terminplanung
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Testen Sie die FahrschulPro Terminverwaltung 30 Tage kostenlos.
          </p>
          <Button 
            onClick={handleStartTrial}
            size="lg"
            className="bg-white text-[#1e3a5f] hover:bg-white/90 text-lg px-8"
          >
            Jetzt kostenlos starten
          </Button>
          <p className="text-sm text-white/70 mt-4">
            Keine Kreditkarte erforderlich • Jederzeit kündbar
          </p>
        </div>
      </section>
    </div>
  );
}