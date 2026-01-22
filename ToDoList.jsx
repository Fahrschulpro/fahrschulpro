import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Plus, Check, Trash2, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import ToDoDialog from './ToDoDialog';

export default function ToDoList() {
  const [showDialog, setShowDialog] = useState(false);
  const [selectedToDo, setSelectedToDo] = useState(null);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: todos = [], isLoading } = useQuery({
    queryKey: ['todos', user?.email],
    queryFn: async () => {
      return await base44.entities.ToDo.filter({ created_by: user.email }, '-faellig_datum');
    },
    enabled: !!user?.email
  });

  const updateToDoMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ToDo.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    }
  });

  const deleteToDoMutation = useMutation({
    mutationFn: (id) => base44.entities.ToDo.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    }
  });

  const handleToggleErledigt = (todo) => {
    updateToDoMutation.mutate({
      id: todo.id,
      data: { erledigt: !todo.erledigt }
    });
  };

  const handleEdit = (todo) => {
    setSelectedToDo(todo);
    setShowDialog(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('To-Do wirklich löschen?')) {
      deleteToDoMutation.mutate(id);
    }
  };

  const priorityColors = {
    niedrig: 'bg-blue-100 text-blue-700 border-blue-200',
    mittel: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    hoch: 'bg-red-100 text-red-700 border-red-200'
  };

  const offeneTodos = todos.filter(t => !t.erledigt);
  const erledigteTodos = todos.filter(t => t.erledigt);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">To-Do Liste</h2>
          <p className="text-sm text-slate-500 mt-1">
            {offeneTodos.length} offen • {erledigteTodos.length} erledigt
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedToDo(null);
            setShowDialog(true);
          }}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Neu
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-8">
          <div className="inline-block w-6 h-6 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : todos.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-400">Keine To-Dos vorhanden</p>
          <p className="text-sm text-slate-400 mt-2">Erstelle deine erste Aufgabe!</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {/* Offene To-Dos */}
          {offeneTodos.map((todo) => {
            const isUeberfaellig = todo.faellig_datum && new Date(todo.faellig_datum) < new Date();
            return (
              <div
                key={todo.id}
                className={`p-4 rounded-lg border-2 transition-all hover:shadow-md ${
                  isUeberfaellig ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggleErledigt(todo)}
                    className="mt-1 w-5 h-5 rounded border-2 border-slate-300 hover:border-green-500 hover:bg-green-50 transition-colors flex items-center justify-center"
                  >
                    {todo.erledigt && <Check className="w-4 h-4 text-green-600" />}
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        onClick={() => handleEdit(todo)}
                        className="flex-1 text-left"
                      >
                        <h3 className="font-medium text-slate-900">{todo.titel}</h3>
                        {todo.beschreibung && (
                          <p className="text-sm text-slate-600 mt-1">{todo.beschreibung}</p>
                        )}
                      </button>
                      
                      <Button
                        variant="ghost"
                        size="icon"
                        className="flex-shrink-0 text-red-500 hover:text-red-700"
                        onClick={() => handleDelete(todo.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className={`text-xs px-2 py-1 rounded-full border ${priorityColors[todo.prioritaet]}`}>
                        {todo.prioritaet}
                      </span>
                      
                      {todo.faellig_datum && (
                        <span className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 ${
                          isUeberfaellig ? 'bg-red-200 text-red-800 border border-red-300' : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}>
                          <Calendar className="w-3 h-3" />
                          {format(new Date(todo.faellig_datum), 'dd.MM.yyyy', { locale: de })}
                        </span>
                      )}
                      
                      <span className="text-xs text-slate-400">
                        Erstellt: {format(new Date(todo.created_date), 'dd.MM.yyyy', { locale: de })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Erledigte To-Dos */}
          {erledigteTodos.length > 0 && (
            <>
              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-sm font-medium text-slate-500 mb-3">Erledigt</h3>
              </div>
              {erledigteTodos.map((todo) => (
                <div
                  key={todo.id}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50 opacity-60"
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => handleToggleErledigt(todo)}
                      className="mt-1 w-5 h-5 rounded border-2 border-green-500 bg-green-500 flex items-center justify-center"
                    >
                      <Check className="w-4 h-4 text-white" />
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <h3 className="font-medium text-slate-600 line-through">{todo.titel}</h3>
                          {todo.beschreibung && (
                            <p className="text-sm text-slate-500 mt-1 line-through">{todo.beschreibung}</p>
                          )}
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="icon"
                          className="flex-shrink-0 text-red-400 hover:text-red-600"
                          onClick={() => handleDelete(todo.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {showDialog && (
        <ToDoDialog
          todo={selectedToDo}
          onClose={() => {
            setShowDialog(false);
            setSelectedToDo(null);
          }}
        />
      )}
    </div>
  );
}