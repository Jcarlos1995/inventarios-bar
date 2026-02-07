import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUsers, createUser, updateUser, deleteUser } from '../../services/userService';
import { UserForm } from '../../components/users/UserForm';
import { ROLE_LABELS } from '../../utils/roles';
import { useAuthStore } from '../../store/authStore';

export function UsersPage() {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);
  const [editingUser, setEditingUser] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
  });

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setShowForm(false);
    },
    onError: (err) => alert(err.response?.data?.message || 'Error al crear usuario'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setShowForm(false);
      setEditingUser(null);
    },
    onError: (err) => alert(err.response?.data?.message || 'Error al actualizar'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
    onError: (err) => alert(err.response?.data?.message || 'Error al desactivar'),
  });

  const handleSubmit = (form) => {
    if (editingUser) {
      updateMutation.mutate({ id: editingUser.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleDesactivar = (user) => {
    if (user.id === currentUser?.id) {
      alert('No puedes desactivar tu propio usuario');
      return;
    }
    if (confirm(`¿Desactivar a "${user.name}"? No podrá iniciar sesión.`)) {
      deleteMutation.mutate(user.id);
    }
  };

  const handleReactivar = (user) => {
    if (confirm(`¿Reactivar a "${user.name}"?`)) {
      updateMutation.mutate({ id: user.id, data: { ...user, isActive: true } });
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Usuarios</h2>
        <button
          onClick={() => {
            setEditingUser(null);
            setShowForm(true);
          }}
          className="rounded bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
        >
          + Nuevo usuario
        </button>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
        <p className="mb-4 text-sm text-gray-600">
          Solo el administrador puede crear y gestionar usuarios. Cada rol tiene acceso a módulos
          específicos.
        </p>

        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Cargando usuarios...</div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No hay usuarios. Crea el primer usuario administrador.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-600">
                    Nombre
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-600">
                    Email
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-600">
                    Rol
                  </th>
                  <th className="px-4 py-2 text-center text-xs font-medium uppercase text-gray-600">
                    Estado
                  </th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {users.map((u) => (
                  <tr key={u.id} className={!u.isActive ? 'bg-gray-50' : ''}>
                    <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                        {ROLE_LABELS[u.role] || u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline rounded px-2 py-0.5 text-xs ${
                          u.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {u.isActive ? 'Activo' : 'Desactivado'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(u)}
                          className="text-amber-600 hover:text-amber-800"
                          title="Editar"
                        >
                          ✎
                        </button>
                        {u.isActive && u.id !== currentUser?.id && (
                          <button
                            onClick={() => handleDesactivar(u)}
                            className="text-red-600 hover:text-red-800"
                            title="Desactivar"
                          >
                            ✕
                          </button>
                        )}
                        {!u.isActive && (
                          <button
                            onClick={() => handleReactivar(u)}
                            className="text-green-600 hover:text-green-800"
                            title="Reactivar"
                          >
                            ↻
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-bold text-gray-800">
              {editingUser ? 'Editar usuario' : 'Nuevo usuario'}
            </h3>
            <UserForm
              user={editingUser}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingUser(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
