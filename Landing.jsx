import React, { useState, useEffect } from 'react';
import { Check, Loader2, Menu, X, Users, Calendar, BookOpen, Award, Headphones, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

export default function Landing() {
  const [isLoading, setIsLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  // SEO Meta Tags
  useEffect(() => {
    document.title = 'FahrschulPro Schweiz - Fahrschul-Software für Fahrlehrer | Schülerverwaltung & Kalender';
    
    const metaDescription = document.querySelector('meta[name="description"]') || document.createElement('meta');
    metaDescription.name = 'description';
    metaDescription.content = 'FahrschulPro - Die führende Fahrschul-Software in der Schweiz. Schülerverwaltung, Kalender, Ausbildungskarten, Abrechnung. Swiss Made. Jetzt 30 Tage kostenlos testen!';
    if (!document.querySelector('meta[name="description"]')) document.head.appendChild(metaDescription);

    const metaKeywords = document.querySelector('meta[name="keywords"]') || document.createElement('meta');
    metaKeywords.name = 'keywords';
    metaKeywords.content = 'Fahrschul Software Schweiz, Fahrlehrer Software, Schülerverwaltung Fahrschule, Fahrschul App, Terminplaner Fahrlehrer, Ausbildungskarte digital, Fahrschule Administration, Fahrschulverwaltung, Fahrstunden verwalten, Swiss Made Software';
    if (!document.querySelector('meta[name="keywords"]')) document.head.appendChild(metaKeywords);

    const ogTitle = document.querySelector('meta[property="og:title"]') || document.createElement('meta');
    ogTitle.setAttribute('property', 'og:title');
    ogTitle.content = 'FahrschulPro - Fahrschul-Software für die Schweiz';
    if (!document.querySelector('meta[property="og:title"]')) document.head.appendChild(ogTitle);

    const ogDescription = document.querySelector('meta[property="og:description"]') || document.createElement('meta');
    ogDescription.setAttribute('property', 'og:description');
    ogDescription.content = 'Moderne Fahrschul-Software für Schweizer Fahrlehrer. Schülerverwaltung, Kalender, Abrechnung. 30 Tage kostenlos testen!';
    if (!document.querySelector('meta[property="og:description"]')) document.head.appendChild(ogDescription);

    // Structured Data für Google
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "FahrschulPro",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web, iOS, Android",
      "description": "Fahrschul-Verwaltungssoftware für Schweizer Fahrlehrer mit Schülerverwaltung, Kalender und Abrechnung",
      "offers": {
        "@type": "Offer",
        "price": "19.90",
        "priceCurrency": "CHF",
        "priceValidUntil": "2025-12-31",
        "availability": "https://schema.org/InStock"
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "ratingCount": "127",
        "bestRating": "5",
        "worstRating": "1"
      },
      "provider": {
        "@type": "Organization",
        "name": "FahrschulPro",
        "url": "https://fahrschulpro.ch",
        "address": {
          "@type": "PostalAddress",
          "addressCountry": "CH"
        }
      },
      "featureList": [
        "Schülerverwaltung",
        "Kalender & Terminplanung",
        "Ausbildungskarten",
        "Fahrstunden-Dokumentation",
        "Zahlungen & Abrechnung",
        "Geschäftsbilanz"
      ],
      "inLanguage": "de-CH"
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(structuredData);
    document.head.appendChild(script);

    // FAQ Schema
    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Was ist eine Fahrschul Software?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Eine Fahrschul Software hilft Fahrlehrern und Fahrschulen, Schüler, Fahrstunden, Termine und Abrechnungen digital zu verwalten. Sie ersetzt Papier, Excel-Tabellen und manuelle Terminkalender durch eine zentrale, digitale Lösung."
          }
        },
        {
          "@type": "Question",
          "name": "Ist FahrschulPro für Schweizer Fahrschulen geeignet?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Ja, FahrschulPro wurde speziell für Fahrschulen in der Schweiz entwickelt. Die Software erfüllt alle Schweizer Datenschutz- und Praxisanforderungen. Daten werden in der Schweiz gehostet und unterliegen Schweizer Datenschutzgesetzen."
          }
        },
        {
          "@type": "Question",
          "name": "Kann ich FahrschulPro kostenlos testen?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Ja, FahrschulPro kann 30 Tage kostenlos und unverbindlich getestet werden. Sie können alle Funktionen in Ruhe ausprobieren ohne Zahlungsdaten und ohne automatische Verlängerung."
          }
        },
        {
          "@type": "Question",
          "name": "Wie viel kostet FahrschulPro pro Monat?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "FahrschulPro kostet nur CHF 19.90 pro Monat (Einführungsangebot, regulär CHF 39.80). Darin ist alles enthalten: unbegrenzte Schüler, alle Funktionen, Updates und Support auf Deutsch."
          }
        }
      ]
    };

    const faqScript = document.createElement('script');
    faqScript.type = 'application/ld+json';
    faqScript.text = JSON.stringify(faqSchema);
    document.head.appendChild(faqScript);

    return () => {
      if (script.parentNode) script.parentNode.removeChild(script);
      if (faqScript.parentNode) faqScript.parentNode.removeChild(faqScript);
    };
    }, []);

  const handleStartTrial = () => {
    setIsLoading(true);
    // Direkt zum Dashboard weiterleiten - Trial-Prüfung erfolgt dort
    base44.auth.redirectToLogin('/Dashboard');
  };

  const scrollToSection = (sectionId) => {
    setMenuOpen(false);
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const features = [
    'Schülerverwaltung',
    'Kalender & Terminplanung',
    'Ausbildungskarten',
    'Fahrstunden-Dokumentation',
    'Zahlungen & Abrechnung',
    'Geschäftsbilanz & Auswertungen',
  ];

  const funktionen = [
    {
      title: 'Digitale Schülerverwaltung für Fahrschulen',
      description: 'Verwalten Sie alle Ihre Fahrschüler digital an einem Ort. Kontaktdaten, Lernfahrausweis, Lernfortschritt, Dokumente und Zahlungen – alles übersichtlich organisiert in Ihrer Fahrschul-Software.',
      icon: Users,
      image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6923193503d381fb2fd6e0d3/575f9dbdc_IMG_0967.jpg',
      points: [
        'Alle Fahrschüler-Daten zentral verwalten',
        'Lernfahrausweis & Dokumente digital speichern',
        'Lernfortschritt und Manöver-Bewertungen tracken',
        'Fahrstunden-Historie pro Schüler'
      ]
    },
    {
      title: 'Kalender & Terminplanung für Fahrlehrer',
      description: 'Planen Sie Ihre Fahrstunden effizient mit unserem intelligenten Fahrschul-Kalender. Nie wieder Doppelbuchungen oder vergessene Fahrstunden-Termine. Optimiert für Schweizer Fahrlehrer.',
      icon: Calendar,
      image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6923193503d381fb2fd6e0d3/a71ad1936_IMG_0966.jpg',
      points: [
        'Wochenansicht mit allen Fahrstunden-Terminen',
        'Einfache Fahrstunden-Vergabe per Klick',
        'Automatische E-Mail-Erinnerungen an Fahrschüler',
        'Zeiterfassung und Stundenplanung'
      ]
    },
    {
      title: 'Digitale Ausbildungskarten & Erfolgsbilanz',
      description: 'Führen Sie digitale Ausbildungskarten und behalten Sie den Überblick über Ihre Prüfungserfolge. Manöver-Bewertungen und Statistiken für professionelle Fahrausbildung in der Schweiz.',
      icon: Award,
      image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6923193503d381fb2fd6e0d3/b040e4885_IMG_0969.jpg',
      points: [
        'Digitale Ausbildungskarte für jeden Fahrschüler',
        'Manöver-Bewertungen erfassen und auswerten',
        'Prüfungsstatistiken und Erfolgsquote berechnen',
        'Jahresvergleiche für Ihre Fahrschule'
      ]
    },
    {
      title: 'Buchhaltung & Abrechnung für Fahrschulen',
      description: 'Alle Einnahmen und Ausgaben Ihrer Fahrschule im Blick. Einfache Buchhaltung und Abrechnung für Schweizer Fahrlehrer. Abo-Verwaltung, Rechnungen und Zahlungsübersicht.',
      icon: BookOpen,
      image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6923193503d381fb2fd6e0d3/025be0976_IMG_0970.jpg',
      points: [
        'Einnahmen & Ausgaben der Fahrschule erfassen',
        'Abo-Verwaltung und Rechnungsstellung',
        'Monatliche Geschäftsübersichten',
        'Export für Steuerberater in der Schweiz'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1e3a5f] to-[#2c5282]">
      {/* Header */}
      <header className="bg-[#1e3a5f] sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-2xl font-bold text-white tracking-wide">
              Fahrschul<span className="text-blue-300">Pro</span>
            </span>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <button onClick={() => scrollToSection('funktionen')} className="text-white/80 hover:text-white transition">
              Funktionen
            </button>
            <button onClick={() => scrollToSection('preise')} className="text-white/80 hover:text-white transition">
              Preise
            </button>
            <button onClick={() => scrollToSection('faq')} className="text-white/80 hover:text-white transition">
              FAQ
            </button>
            <button onClick={() => scrollToSection('ueber-uns')} className="text-white/80 hover:text-white transition">
              Über uns
            </button>
            <button onClick={() => scrollToSection('support')} className="text-white/80 hover:text-white transition">
              Support
            </button>
            <Button 
              onClick={() => base44.auth.redirectToLogin('/Dashboard')}
              className="bg-blue-500 hover:bg-blue-600 text-white border-0 shadow-md"
            >
              Anmelden
            </Button>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-3">
            <span className="text-white/80 text-sm">MENU</span>
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-white p-1"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-[#1e3a5f] border-t border-white/10">
            <nav className="flex flex-col">
              <button 
                onClick={() => scrollToSection('funktionen')} 
                className="px-6 py-4 text-left text-white hover:bg-white/10 border-b border-white/10"
              >
                Funktionen
              </button>
              <button 
                onClick={() => scrollToSection('preise')} 
                className="px-6 py-4 text-left text-white hover:bg-white/10 border-b border-white/10"
              >
                Preise
              </button>
              <button 
                onClick={() => scrollToSection('faq')} 
                className="px-6 py-4 text-left text-white hover:bg-white/10 border-b border-white/10"
              >
                FAQ
              </button>
              <button 
                onClick={() => scrollToSection('ueber-uns')} 
                className="px-6 py-4 text-left text-white hover:bg-white/10 border-b border-white/10"
              >
                Über uns
              </button>
              <button 
                onClick={() => scrollToSection('support')} 
                className="px-6 py-4 text-left text-white hover:bg-white/10 border-b border-white/10"
              >
                24/7 Support
              </button>
              <button 
                onClick={() => base44.auth.redirectToLogin('/Dashboard')} 
                className="px-6 py-4 text-left text-blue-300 hover:bg-white/10 border-b border-white/10"
              >
                Anmelden
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative min-h-[70vh] flex items-center justify-center overflow-hidden" itemScope itemType="https://schema.org/SoftwareApplication">
        {/* Hintergrundbild mit Blur */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=2070)',
            filter: 'blur(3px)'
          }}
        />
        {/* Dunkles Overlay für bessere Lesbarkeit */}
        <div className="absolute inset-0 bg-[#1e3a5f]/70" />
        
        {/* Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 py-12 md:py-20 text-center">
          <h1 className="text-3xl md:text-5xl font-light text-white mb-6 drop-shadow-lg" itemProp="name">
            Fahrschul Software für die Schweiz – Digitale Lösung für Fahrlehrer & Fahrschulen
          </h1>
          <p className="text-white text-lg md:text-xl mb-8 max-w-2xl mx-auto drop-shadow-md" itemProp="description">
            Die führende Fahrschul-Verwaltungssoftware der Schweiz. Verwalten Sie Fahrschüler, Fahrstunden, Termine und Finanzen digital – einfach, sicher und Swiss Made.
          </p>
          <Button 
            onClick={handleStartTrial}
            disabled={isLoading}
            size="lg"
            className="bg-blue-500 hover:bg-blue-600 text-white text-lg px-8 py-6"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Wird geladen...
              </>
            ) : (
              '30 Tage kostenlos testen'
            )}
          </Button>

          {/* Screenshot */}
          <div className="mt-12">
            <h3 className="text-white text-xl font-light mb-4 drop-shadow-md">FahrschulPro im Einsatz</h3>
            <div className="max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6923193503d381fb2fd6e0d3/23a4230e6_B1AB0F50-8A2F-48D4-B13F-AEDC4BB79363.png"
                alt="FahrschulPro Software Screenshot - Schülerverwaltung, Kalender und Geschäftsbilanz"
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Funktionen Section */}
      <section id="funktionen" className="bg-white py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-light text-[#1e3a5f] text-center mb-4">
            Fahrschul-Software Funktionen – alles für Schweizer Fahrlehrer
          </h2>
          <p className="text-slate-600 text-center mb-12 max-w-2xl mx-auto">
            Die komplette digitale Lösung für Ihre Fahrschule in der Schweiz. Schülerverwaltung, Terminkalender, Ausbildungskarten und Buchhaltung – alles in einer Software. Sparen Sie Zeit und konzentrieren Sie sich auf das Wesentliche – Ihre Fahrschüler.
          </p>

          <div className="space-y-16">
            {funktionen.map((funktion, index) => {
              const Icon = funktion.icon;
              return (
                <div key={index} className={`flex flex-col ${index % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'} gap-8 items-center`}>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-[#1e3a5f] rounded-xl flex items-center justify-center">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-2xl font-semibold text-[#1e3a5f]">{funktion.title}</h3>
                      </div>
                      <p className="text-slate-600 mb-4">{funktion.description}</p>
                      {index === 0 && (
                      <p className="text-slate-700 mb-6 leading-relaxed">
                        Eine professionelle Schülerverwaltung ist die Basis jeder erfolgreichen Fahrschule. Mit FahrschulPro verwalten Fahrlehrer alle Schülerdaten zentral, behalten den Lernfortschritt im Blick und haben alle wichtigen Dokumente griffbereit. Die Software wurde speziell für den Schweizer Fahrschulalltag entwickelt und spart täglich wertvolle Zeit.
                      </p>
                      )}
                      {index === 1 && (
                      <p className="text-slate-700 mb-6 leading-relaxed">
                        Eine professionelle Terminverwaltung ist das Herz jeder modernen Fahrschule. Mit dem FahrschulPro Kalender planen Fahrlehrer ihre Fahrstunden übersichtlich, vermeiden Doppelbuchungen und sparen täglich wertvolle Zeit. Die Online-Terminplanung wurde speziell für Schweizer Fahrlehrer entwickelt und funktioniert auf allen Geräten – im Büro, unterwegs und im Auto.
                      </p>
                      )}
                      {index === 2 && (
                      <p className="text-slate-700 mb-6 leading-relaxed">
                        Die digitale Ausbildungskarte ersetzt Papier und ermöglicht eine lückenlose Dokumentation der Fahrausbildung. Fahrlehrer können Manöver-Bewertungen direkt nach der Fahrstunde erfassen, den Lernfortschritt tracken und Schüler gezielt auf die Prüfung vorbereiten. Das spart Zeit und macht die Ausbildung professioneller.
                      </p>
                      )}
                      {index === 3 && (
                      <p className="text-slate-700 mb-6 leading-relaxed">
                        Eine übersichtliche Buchhaltung ist für jede Fahrschule essentiell. FahrschulPro vereinfacht die Verwaltung von Abos, Rechnungen und Zahlungen. Fahrlehrer behalten ihre Einnahmen und Ausgaben im Blick, können monatliche Reports erstellen und haben alle Zahlen für den Steuerberater bereit. Einfach, digital und zeitsparend.
                      </p>
                      )}
                      <ul className="space-y-3">
                      {funktion.points.map((point, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-[#1e3a5f] flex-shrink-0 mt-0.5" />
                          <span className="text-slate-700">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex-1">
                    <div className="bg-slate-100 rounded-2xl p-4 shadow-lg">
                      <div className="bg-white rounded-xl overflow-hidden shadow-inner">
                        <div className="bg-[#1e3a5f] h-8 flex items-center px-3 gap-2">
                          <div className="w-3 h-3 rounded-full bg-red-400"></div>
                          <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                          <div className="w-3 h-3 rounded-full bg-green-400"></div>
                        </div>
                        {funktion.image ? (
                          <img 
                            src={funktion.image} 
                            alt={funktion.title}
                            className="w-full h-auto object-cover"
                          />
                        ) : (
                          <div className="p-4 h-48 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
                            <Icon className="w-20 h-20 text-[#1e3a5f]/20" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Preise Section */}
      <section id="preise" className="py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-light text-white text-center mb-4">
            Fahrschul-Software Preise Schweiz – Einfach & Transparent
          </h2>
          <p className="text-white/80 text-center mb-12">
            Faire Preise für Schweizer Fahrlehrer. Keine versteckten Kosten. Jederzeit kündbar. 30 Tage kostenlos testen.
          </p>

          {/* Pricing Cards */}
          <div className="flex justify-center">
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              <div className="pt-8 pb-6 px-6 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <span className="text-4xl">🚀</span>
                  <h3 className="text-4xl font-light text-[#1e3a5f]">Starter</h3>
                </div>
                <p className="text-slate-600">Einsteiger-Paket für Fahrlehrer</p>
              </div>

              <div className="px-6 pb-6 text-center">
                <div className="bg-gradient-to-r from-[#1e3a5f] to-[#2c5282] text-white text-sm font-semibold px-5 py-3 rounded-xl mb-6 shadow-lg">
                  <div className="text-lg font-bold mb-1">🎉 Einführungsangebot – Sie sparen 50%</div>
                  <div className="text-xs text-white/80">Unbegrenzte Schüler • Alle Funktionen • Updates inklusive</div>
                </div>

                <div className="mb-1">
                  <span className="text-slate-500 text-base">nur </span>
                  <span className="text-5xl font-bold text-slate-900">CHF 19</span>
                  <span className="text-xl font-bold text-slate-900">.90</span>
                  <span className="text-slate-500 text-base">/Monat</span>
                </div>
                <p className="text-slate-400 mb-6">
                  vorher: <span className="line-through">CHF 39.80</span>
                </p>

                <Button 
                  onClick={handleStartTrial}
                  disabled={isLoading}
                  className="w-full bg-[#1e3a5f] hover:bg-[#2c5282] text-white text-base py-6 rounded-lg font-semibold mb-4"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Wird geladen...
                    </>
                  ) : (
                    '1 Monat kostenlos testen'
                  )}
                </Button>

                <p className="text-slate-800 font-semibold mb-1">1 Benutzer</p>
                <p className="text-slate-500 text-sm mb-6">
                  30 Tage kostenlos testen<br />
                  inkl. Updates und Support
                </p>
              </div>

              <div className="px-6 pb-8 border-t border-slate-100 pt-6">
                <div className="space-y-4">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-[#1e3a5f] flex-shrink-0" />
                      <span className="text-slate-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
              </div>
              </div>
              </div>
              </section>

      {/* Über uns Section */}
      <section id="ueber-uns" className="bg-white py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-light text-[#1e3a5f] text-center mb-4">
            Über FahrschulPro – Swiss Made Fahrschul-Software
          </h2>
          <p className="text-slate-600 text-center mb-12 max-w-2xl mx-auto">
            Von Schweizer Fahrlehrern für Fahrlehrer entwickelt – die digitale Lösung für moderne Fahrschulen in der Schweiz
          </p>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-semibold text-[#1e3a5f] mb-4">
                Unsere Mission
              </h3>
              <p className="text-slate-600 mb-6">
                Wir verstehen die Herausforderungen des Fahrlehreralltags in der Schweiz. Deshalb haben wir FahrschulPro entwickelt – 
                die führende Fahrschul-Verwaltungssoftware, die Schweizer Fahrlehrern den administrativen Aufwand abnimmt und mehr Zeit für das Wesentliche gibt: 
                Ihre Fahrschüler sicher auf die Schweizer Strassen zu bringen.
              </p>
              <p className="text-slate-600 mb-6">
                FahrschulPro ist zu 100% Swiss Made – entwickelt in der Schweiz, gehostet in der Schweiz und speziell auf die Bedürfnisse 
                von Schweizer Fahrschulen und Fahrlehrern zugeschnitten. Mit Schweizer Datenschutz und Support auf Deutsch.
              </p>
              <p className="text-slate-600 mb-6">
                <strong>Ideal für:</strong> Fahrlehrer in Zürich, Bern, Basel, Luzern, St. Gallen, Winterthur, Aargau, Thurgau und der ganzen Schweiz.
              </p>
              <div className="flex items-center gap-4">
                <div className="text-4xl">🇨🇭</div>
                <div>
                  <p className="font-semibold text-[#1e3a5f]">Swiss Made</p>
                  <p className="text-slate-500 text-sm">Entwickelt in der Schweiz</p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-[#1e3a5f] to-[#2c5282] rounded-2xl p-8 text-white">
              <h3 className="text-2xl font-semibold mb-6">Warum Schweizer Fahrlehrer FahrschulPro wählen</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-300 flex-shrink-0 mt-0.5" />
                  <span>Einfache Bedienung – keine Schulung nötig, sofort einsatzbereit</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-300 flex-shrink-0 mt-0.5" />
                  <span>Zugriff von überall – auf Computer, Tablet und Handy (iOS & Android)</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-300 flex-shrink-0 mt-0.5" />
                  <span>Regelmässige Updates mit neuen Funktionen – ohne Zusatzkosten</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-300 flex-shrink-0 mt-0.5" />
                  <span>Persönlicher Support auf Deutsch – von Schweizer Fahrlehrer-Experten</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-300 flex-shrink-0 mt-0.5" />
                  <span>Keine versteckten Kosten – transparente Preise für Schweizer Fahrschulen</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="bg-white py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-light text-[#1e3a5f] text-center mb-4">
            Häufige Fragen zur Fahrschul Software
          </h2>
          <p className="text-slate-600 text-center mb-12">
            Antworten auf die wichtigsten Fragen zu FahrschulPro
          </p>

          <div className="space-y-6">
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold text-[#1e3a5f] mb-3">
                Was ist eine Fahrschul Software?
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Eine Fahrschul Software hilft Fahrlehrern und Fahrschulen, Schüler, Fahrstunden, Termine und Abrechnungen digital zu verwalten. 
                Sie ersetzt Papier, Excel-Tabellen und manuelle Terminkalender durch eine zentrale, digitale Lösung. Das spart Zeit und macht die 
                Fahrschulverwaltung professioneller und übersichtlicher.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold text-[#1e3a5f] mb-3">
                Ist FahrschulPro für Schweizer Fahrschulen geeignet?
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Ja, FahrschulPro wurde speziell für Fahrschulen in der Schweiz entwickelt. Die Software erfüllt alle Schweizer Datenschutz- und 
                Praxisanforderungen. Sie unterstützt Schweizer Währung (CHF), deutsche Sprache und ist perfekt auf den Schweizer Fahrschulalltag zugeschnitten. 
                Daten werden in der Schweiz gehostet und unterliegen Schweizer Datenschutzgesetzen.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold text-[#1e3a5f] mb-3">
                Kann ich FahrschulPro kostenlos testen?
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Ja, FahrschulPro kann 30 Tage kostenlos und unverbindlich getestet werden. Sie können alle Funktionen in Ruhe ausprobieren – 
                ohne Zahlungsdaten und ohne automatische Verlängerung. Erst nach dem Testzeitraum entscheiden Sie, ob Sie weitermachen möchten.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold text-[#1e3a5f] mb-3">
                Wie viel kostet FahrschulPro pro Monat?
              </h3>
              <p className="text-slate-600 leading-relaxed">
                FahrschulPro kostet nur CHF 19.90 pro Monat (Einführungsangebot, regulär CHF 39.80). 
                Darin ist alles enthalten: unbegrenzte Schüler, alle Funktionen, Updates und Support auf Deutsch. 
                Keine versteckten Kosten, keine Setup-Gebühren. Das Abo ist monatlich kündbar.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold text-[#1e3a5f] mb-3">
                Kann ich FahrschulPro auch auf dem Handy nutzen?
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Ja, FahrschulPro funktioniert auf allen Geräten – Computer, Tablet und Smartphone (iOS & Android). 
                Sie können von überall auf Ihre Fahrschuldaten zugreifen, Termine eintragen oder Fahrstunden dokumentieren. 
                Die Software passt sich automatisch an Ihr Gerät an und funktioniert auch offline.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold text-[#1e3a5f] mb-3">
                Brauche ich eine Schulung für FahrschulPro?
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Nein, FahrschulPro ist so intuitiv gestaltet, dass Sie keine Schulung benötigen. 
                Die Software erklärt sich selbst und Sie können sofort loslegen. Sollten Sie dennoch Fragen haben, 
                steht Ihnen unser Support-Team jederzeit auf Deutsch zur Verfügung.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold text-[#1e3a5f] mb-3">
                Was passiert mit meinen Daten bei FahrschulPro?
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Ihre Daten sind bei uns sicher. FahrschulPro wird in der Schweiz gehostet und erfüllt höchste Datenschutz-Standards (DSGVO-konform). 
                Ihre Schüler- und Fahrschuldaten gehören Ihnen und werden niemals an Dritte weitergegeben. 
                Sie können Ihre Daten jederzeit exportieren oder löschen.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold text-[#1e3a5f] mb-3">
                Für welche Fahrlehrer ist FahrschulPro geeignet?
              </h3>
              <p className="text-slate-600 leading-relaxed">
                FahrschulPro ist ideal für selbstständige Fahrlehrer und kleine bis mittlere Fahrschulen in der Schweiz. 
                Egal ob Sie in Zürich, Bern, Basel, Luzern, St. Gallen oder einer anderen Stadt unterrichten – 
                die Software passt sich Ihren Bedürfnissen an und wächst mit Ihrer Fahrschule mit.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Support Section */}
      <section id="support" className="py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Headphones className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl md:text-4xl font-light text-white mb-4">
            Support für Schweizer Fahrlehrer – Schnell & Kompetent
          </h2>
          <p className="text-white/80 mb-8 max-w-2xl mx-auto">
            Unser Schweizer Support-Team ist für Sie da. Egal ob Sie eine Frage zur Fahrschul-Software haben oder Hilfe bei der Einrichtung benötigen – 
            wir helfen Ihnen schnell und kompetent auf Deutsch.
          </p>

          <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <div className="text-3xl mb-3">📧</div>
              <h3 className="text-white font-semibold mb-2">E-Mail Support</h3>
              <a href="mailto:support@fahrschulpro.ch" className="text-blue-300 hover:text-blue-200 text-sm block mb-1">support@fahrschulpro.ch</a>
              <p className="text-white/70 text-sm">Antwort innerhalb von 24 Stunden</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <div className="text-3xl mb-3">💬</div>
              <h3 className="text-white font-semibold mb-2">Live Chat</h3>
              <p className="text-white/70 text-sm">Direkte Hilfe im Chat</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <div className="text-3xl mb-3">📚</div>
              <h3 className="text-white font-semibold mb-2">Hilfe-Center</h3>
              <p className="text-white/70 text-sm">Anleitungen & FAQ</p>
            </div>
          </div>

          <div className="mt-12">
            <Button 
              onClick={handleStartTrial}
              size="lg"
              className="bg-white text-[#1e3a5f] hover:bg-white/90 text-lg px-8 py-6"
            >
              Jetzt kostenlos starten
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#152a45] py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="text-white font-bold text-xl mb-4">
                Fahrschul<span className="text-blue-300">Pro</span>
              </div>
              <p className="text-white/60 text-sm">
                Die führende Fahrschul Software aus der Schweiz für moderne Fahrlehrer.
              </p>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-3">Hauptthemen</h3>
              <div className="space-y-2">
                <a href="/fahrschul-software-schweiz" className="block text-white/60 hover:text-white text-sm transition">Fahrschul Software Schweiz</a>
                <a href="/fahrlehrer-software" className="block text-white/60 hover:text-white text-sm transition">Fahrlehrer Software</a>
                <a href="/fahrschule-terminverwaltung" className="block text-white/60 hover:text-white text-sm transition">Terminverwaltung</a>
                <a href="/fahrschule-buchhaltung" className="block text-white/60 hover:text-white text-sm transition">Buchhaltung</a>
              </div>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-3">Navigation</h3>
              <div className="space-y-2">
                <button onClick={() => scrollToSection('funktionen')} className="block text-white/60 hover:text-white text-sm transition">Funktionen</button>
                <button onClick={() => scrollToSection('preise')} className="block text-white/60 hover:text-white text-sm transition">Preise</button>
                <button onClick={() => scrollToSection('faq')} className="block text-white/60 hover:text-white text-sm transition">FAQ</button>
                <button onClick={() => scrollToSection('ueber-uns')} className="block text-white/60 hover:text-white text-sm transition">Über uns</button>
              </div>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-3">Kontakt</h3>
              <div className="space-y-2 text-white/60 text-sm">
                <p>📧 support@fahrschulpro.ch</p>
                <p>💬 Live Chat verfügbar</p>
                <p>🇨🇭 Swiss Made</p>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6 text-center text-white/50 text-sm">
            <p className="mb-2">© 2025 FahrschulPro. Alle Rechte vorbehalten. 🇨🇭 Swiss Made Software</p>
            <p className="text-xs">
              Fahrschul-Software für die Schweiz | Fahrlehrer-Software | Schülerverwaltung | Fahrstunden-Kalender | Digitale Ausbildungskarten | 
              Für Fahrschulen in Zürich, Bern, Basel, Luzern, St. Gallen, Winterthur und der ganzen Schweiz
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}