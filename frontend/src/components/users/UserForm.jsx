import { useState, useEffect } from 'react';
import { ROLE_LABELS, ROLES } from '../../utils/roles';

const ROLE_OPTIONS = [
  { value: ROLES.ADMIN, label: ROLE_LABELS.ADMIN },
  { value: ROLES.MANAGER, label: ROLE_LABELS.MANAGER },
  { value: ROLES.ALMACENERO, label: ROLE_LABELS.ALMACENERO },
  { value: ROLES.VENTAS, label: ROLE_LABELS.VENTAS },
  { value: ROLES.MANTENIMIENTO, label: ROLE_LABELS.MANTENIMIENTO },
];

export function UserForm({ user, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: ROLES.VENTAS,
    isActive: true,
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name ?? '',
        email: user.email ?? '',
        password: '',
        role: user.role ?? ROLES.VENTAS,
        isActive: user.isActive ?? true,
      });
    } else {
      setForm({
        name: '',
        email: '',
        password: '',
        role: ROLES.VENTAS,
        isActive: true,
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      alert('El nombre es obligatorio');
      return;
    }
    if (!form.email.trim()) {
      alert('El email es obligatorio');
      return;
    }
    if (!user && !form.password.trim()) {
      alert('La contraseña es obligatoria para nuevos usuarios');
      return;
    }
    const data = { ...form, email: form.email.trim().toLowerCase() };
    if (!data.password?.trim()) delete data.password;
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Nombre *</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-200"
          placeholder="Nombre completo"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Email *</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          required
          disabled={!!user}
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none disabled:bg-gray-100"
          placeholder="correo@ejemplo.com"
        />
        {user && <p className="mt-1 text-xs text-gray-500">El email no se puede cambiar</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Contraseña {user ? '(dejar vacío para no cambiar)' : '*'}
        </label>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          required={!user}
          minLength={6}
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
          placeholder="Mínimo 6 caracteres"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Rol (jerarquía) *</label>
        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          required
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
        >
          {ROLE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-gray-500">
          Admin: usuarios | Gerente: gestión | Almacenero: inventario | Ventas: ventas | Mantenimiento: todo
        </p>
      </div>

      {user && (
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
              className="rounded"
            />
            <span className="text-sm text-gray-700">Usuario activo</span>
          </label>
        </div>
      )}

      <div className="flex justify-end gap-2 border-t pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button type="submit" className="rounded bg-amber-600 px-4 py-2 text-white hover:bg-amber-700">
          {user ? 'Guardar' : 'Crear usuario'}
        </button>
      </div>
    </form>
  );
}
