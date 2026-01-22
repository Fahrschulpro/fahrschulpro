import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import StudentCard from '../components/students/StudentCard';
import StudentDialog from '../components/students/StudentDialog';
import StudentDetailDialog from '../components/students/StudentDetailDialog';
import AusbildungskarteExport from '../components/students/AusbildungskarteExport';
import { FileDown } from 'lucide-react';

export default function Schueler() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showBulkExport, setShowBulkExport] = useState(false);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students', user?.email],
    queryFn: async () => {
      return await base44.entities.Student.filter({ created_by: user.email }, '-created_date');
    },
    staleTime: 60000,
    refetchOnWindowFocus: false,
    enabled: !!user?.email
  });

  const { data: allBewertungen = [] } = useQuery({
    queryKey: ['all-bewertungen', user?.email],
    queryFn: async () => {
      return await base44.entities.ManoeverBewertung.filter({ created_by: user.email });
    },
    enabled: !!user?.email
  });

  const createStudentMutation = useMutation({
    mutationFn: (data) => base44.entities.Student.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setShowAddDialog(false);
    }
  });

  // Nur nicht-archivierte Schüler anzeigen
  const activeStudents = students.filter(s => !s.archiviert);
  
  const filteredStudents = activeStudents.filter(student => {
    const search = searchTerm.toLowerCase();
    return (
      student.vorname?.toLowerCase().includes(search) ||
      student.nachname?.toLowerCase().includes(search) ||
      student.email?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Schüler</h1>
          <p className="text-slate-500">{activeStudents.length} aktive Fahrschüler</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setShowBulkExport(true)}
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-50"
          >
            <FileDown className="w-4 h-4 mr-2" />
            Ausbildungskarten
          </Button>
          <Button
            onClick={() => setShowAddDialog(true)}
            className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/30"
          >
            <Plus className="w-4 h-4 mr-2" />
            Neuer Schüler
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
        <Input
          placeholder="Schüler suchen..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 bg-white border-slate-200"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-400">
            {searchTerm ? 'Keine Schüler gefunden' : 'Noch keine Schüler vorhanden'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              onClick={() => setSelectedStudent(student)}
            />
          ))}
        </div>
      )}

      {showAddDialog && (
        <StudentDialog
          onClose={() => setShowAddDialog(false)}
          onSave={(data) => createStudentMutation.mutate(data)}
        />
      )}

      {selectedStudent && (
        <StudentDetailDialog
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}

      {showBulkExport && (
        <AusbildungskarteExport
          students={activeStudents}
          allBewertungen={allBewertungen}
          onClose={() => setShowBulkExport(false)}
        />
      )}
    </div>
  );
}