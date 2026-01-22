import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Archive, RotateCcw, Search, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';
import StudentDetailDialog from '../components/students/StudentDetailDialog';

export default function Archiv() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students', user?.email],
    queryFn: async () => {
      return await base44.entities.Student.filter({ created_by: user.email });
    },
    enabled: !!user?.email
  });

  const restoreMutation = useMutation({
    mutationFn: (id) => base44.entities.Student.update(id, { archiviert: false, archiviert_datum: null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Schüler wiederhergestellt');
    }
  });

  const archivedStudents = students.filter(s => s.archiviert === true);
  
  const filteredStudents = archivedStudents.filter(student => {
    const searchLower = searchTerm.toLowerCase();
    return (
      student.vorname?.toLowerCase().includes(searchLower) ||
      student.nachname?.toLowerCase().includes(searchLower) ||
      student.email?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Archive className="w-8 h-8 text-slate-600" />
            Archiv
          </h1>
          <p className="text-slate-500">Abgeschlossene Schüler ({archivedStudents.length})</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <Input
          placeholder="Schüler suchen..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
          <Archive className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-600">Keine archivierten Schüler</h3>
          <p className="text-slate-400 mt-1">Archivierte Schüler erscheinen hier</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="divide-y divide-slate-100">
            {filteredStudents.map((student) => (
              <div 
                key={student.id} 
                className="p-4 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
                onClick={() => setSelectedStudent(student)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-slate-400" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">
                      {student.vorname} {student.nachname}
                    </div>
                    <div className="text-sm text-slate-500">
                      {student.pruefung_status === 'bestanden' && (
                        <span className="text-green-600 font-medium">Prüfung bestanden</span>
                      )}
                      {student.archiviert_datum && (
                        <span className="ml-2">
                          • Archiviert am {format(parseISO(student.archiviert_datum), 'dd.MM.yyyy', { locale: de })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    restoreMutation.mutate(student.id);
                  }}
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Wiederherstellen
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedStudent && (
        <StudentDetailDialog
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
}