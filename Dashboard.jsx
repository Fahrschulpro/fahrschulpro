import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import ToDoList from '../components/dashboard/ToDoList';
import RechnungenOverview from '../components/dashboard/RechnungenOverview';
import Landing from './Landing';

export default function Dashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    base44.auth.isAuthenticated().then(setIsAuthenticated);
  }, []);


  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    enabled: isAuthenticated === true
  });

  const isAdmin = user?.role === 'admin';

  const { data: students = [] } = useQuery({
    queryKey: ['students', user?.email, isAdmin],
    queryFn: async () => {
      if (isAdmin) {
        return await base44.asServiceRole.entities.Student.filter({});
      } else {
        return await base44.entities.Student.filter({ created_by: user.email });
      }
    },
    staleTime: 60000,
    refetchOnWindowFocus: false,
    enabled: isAuthenticated === true && !!user?.email
  });

  const { data: lessons = [] } = useQuery({
    queryKey: ['lessons', user?.email, isAdmin],
    queryFn: async () => {
      if (isAdmin) {
        return await base44.asServiceRole.entities.Fahrstunde.filter({});
      } else {
        return await base44.entities.Fahrstunde.filter({ created_by: user.email });
      }
    },
    staleTime: 30000,
    refetchOnWindowFocus: false,
    enabled: isAuthenticated === true && !!user?.email
  });

  // Willkommens-E-Mail beim ersten Login senden
  useEffect(() => {
    const sendWelcomeEmail = async () => {
      if (!user?.email) return;
      if (user.welcome_email_sent) return;
      
      try {
        await base44.integrations.Core.SendEmail({
          from_name: 'FahrschulPro',
          to: user.email,
          subject: 'Willkommen bei FahrschulPro - Dein Zugang ist bereit!',
          body: `Hallo ${user.full_name || 'lieber Fahrlehrer'},

Herzlich willkommen bei FahrschulPro! 🚗

Dein Zugang ist jetzt aktiv und du kannst alle Funktionen nutzen.

Du hast 30 Tage kostenlose Testphase - danach nur CHF 14.90/Monat.

Mit freundlichen Grüssen
Dein FahrschulPro Team`
        });
        await base44.auth.updateMe({ welcome_email_sent: true });
      } catch (e) {
        console.error('Willkommens-E-Mail Fehler:', e);
      }
    };
    
    if (isAuthenticated && user) {
      sendWelcomeEmail();
    }
  }, [isAuthenticated, user]);



  // Loading state
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Show Landing page for non-authenticated users
  if (!isAuthenticated) {
    return <Landing />;
  }

  // Berechnungen
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  
  // Aktive Schüler - ALLE Schüler (auch archivierte)
  const activeStudents = students?.length || 0;
  
  // Anstehende Fahrstunden (alle zukünftigen aus dem Kalender, nicht abgesagt)
  const upcomingLessons = lessons?.length > 0 
    ? lessons
        .filter(l => {
          if (!l.datum || l.status === 'abgesagt') return false;
          const lessonDate = new Date(l.datum);
          return lessonDate >= now;
        })
        .sort((a, b) => new Date(a.datum) - new Date(b.datum))
    : [];
  
  // Diese Woche - LEKTIONEN (nicht Fahrstunden) in den nächsten 7 Tagen
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const thisWeekLessons = lessons?.length > 0
    ? lessons
        .filter(l => {
          if (!l.datum || l.status === 'abgesagt') return false;
          const lessonDate = new Date(l.datum);
          if (isNaN(lessonDate.getTime())) return false;
          return lessonDate >= now && lessonDate <= weekFromNow;
        })
        .reduce((sum, l) => sum + Math.ceil((l.dauer || 45) / 45), 0)
    : 0;

  // Gesamtstunden (alle abgeschlossenen Fahrstunden)
  const totalHours = lessons?.length > 0 
    ? lessons.filter(l => l.status === 'abgeschlossen').length 
    : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
        <p className="text-slate-500">Übersicht über deine Fahrschule</p>
      </div>

      {/* To-Do Liste */}
      <ToDoList />

      {/* Rechnungen */}
      <RechnungenOverview />
      </div>
      );
      }