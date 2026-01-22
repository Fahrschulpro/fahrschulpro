import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Users, Mail, Building2, Calendar, Shield, Search, Settings, Eye, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import AdminUserDetail from '../components/admin/AdminUserDetail';

export default function Admin() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.isAuthenticated().then(setIsAuthenticated);
  }, []);

  const { data: currentUser, isLoading: loadingCurrentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    enabled: isAuthenticated === true
  });

  const { data: allUsers = [], isLoading: loadingUsers } = useQuery({
    queryKey: ['allUsers'],
    queryFn: async () => {
      const response = await base44.functions.invoke('getAllUsers');
      return response.data.users || [];
    },
    enabled: currentUser?.role === 'admin',
    staleTime: 30000
  });

  const inviteUserMutation = useMutation({
    mutationFn: async ({ email, role }) => {
      return await base44.users.inviteUser(email, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      setShowCreateAdmin(false);
    }
  });

  const filteredUsers = allUsers.filter(user => {
    const search = searchTerm.toLowerCase();
    return (
      user.email?.toLowerCase().includes(search) ||
      user.full_name?.toLowerCase().includes(search) ||
      user.firmenname?.toLowerCase().includes(search)
    );
  });

  // Nicht authentifiziert - Login-Seite anzeigen
  if (isAuthenticated === false) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-red-600 rounded-2xl shadow-lg mb-4">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Admin Bereich</h1>
            <p className="text-slate-600">Nur für autorisierte Administratoren</p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
            <p className="text-center text-slate-600 mb-6">
              Bitte melde dich mit deinem Admin-Account an
            </p>
            <Button 
              onClick={() => base44.auth.redirectToLogin('/Admin')}
              className="w-full bg-red-600 hover:bg-red-700 h-12 text-lg"
            >
              Anmelden
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Authentifiziert aber kein Admin
  if (!loadingCurrentUser && currentUser && currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-2xl mb-4">
            <Shield className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Zugriff verweigert</h1>
          <p className="text-slate-600 mb-6">Du hast keine Berechtigung für diesen Bereich</p>
          <Button 
            onClick={() => window.location.href = '/Dashboard'}
            variant="outline"
          >
            Zurück zum Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // Laden
  if (loadingCurrentUser || loadingUsers) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Lade Admin-Bereich...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Shield className="w-8 h-8 text-red-600" />
            Admin Panel
          </h1>
          <p className="text-slate-500 mt-1">Verwaltung aller FahrschulPro Kunden</p>
        </div>
        <Button 
          onClick={() => setShowCreateAdmin(true)}
          className="bg-red-600 hover:bg-red-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Admin erstellen
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Gesamt Kunden</p>
              <p className="text-3xl font-bold text-slate-900">{allUsers.filter(u => u.role === 'user').length}</p>
            </div>
            <Users className="w-10 h-10 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Admins</p>
              <p className="text-3xl font-bold text-slate-900">{allUsers.filter(u => u.role === 'admin').length}</p>
            </div>
            <Shield className="w-10 h-10 text-red-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Diese Woche</p>
              <p className="text-3xl font-bold text-slate-900">
                {allUsers.filter(u => {
                  const weekAgo = new Date();
                  weekAgo.setDate(weekAgo.getDate() - 7);
                  return new Date(u.created_date) > weekAgo;
                }).length}
              </p>
            </div>
            <Calendar className="w-10 h-10 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Heute</p>
              <p className="text-3xl font-bold text-slate-900">
                {allUsers.filter(u => {
                  const today = new Date().toDateString();
                  return new Date(u.created_date).toDateString() === today;
                }).length}
              </p>
            </div>
            <Calendar className="w-10 h-10 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl p-4 border border-slate-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Suche nach E-Mail, Name oder Firmenname..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Users List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Firma / Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">E-Mail</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Rolle</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Registriert</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {user.logo_url ? (
                        <img src={user.logo_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-slate-400" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-slate-900">{user.firmenname || user.full_name || 'Ohne Name'}</p>
                        {user.full_name && user.firmenname && (
                          <p className="text-sm text-slate-500">{user.full_name}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Mail className="w-4 h-4" />
                      {user.email}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={user.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}>
                      {user.role === 'admin' ? (
                        <><Shield className="w-3 h-3 mr-1" />Admin</>
                      ) : (
                        <><Users className="w-3 h-3 mr-1" />Kunde</>
                      )}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-600">
                      {format(new Date(user.created_date), 'dd.MM.yyyy', { locale: de })}
                    </p>
                    <p className="text-xs text-slate-400">
                      {format(new Date(user.created_date), 'HH:mm', { locale: de })} Uhr
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedUser(user)}
                    >
                      <Settings className="w-4 h-4 mr-1" />
                      Einstellungen
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">Keine Benutzer gefunden</p>
          </div>
        )}
      </div>

      {/* Create Admin Dialog */}
      {showCreateAdmin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Neuen Admin erstellen</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const email = e.target.email.value;
                inviteUserMutation.mutate({ email, role: 'admin' });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">E-Mail *</label>
                <Input
                  type="email"
                  name="email"
                  placeholder="admin@beispiel.ch"
                  required
                />
              </div>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateAdmin(false)}
                  className="flex-1"
                >
                  Abbrechen
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-red-600 hover:bg-red-700"
                  disabled={inviteUserMutation.isPending}
                >
                  {inviteUserMutation.isPending ? 'Erstelle...' : 'Einladen'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Detail Dialog */}
      {selectedUser && (
        <AdminUserDetail
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </div>
  );
}