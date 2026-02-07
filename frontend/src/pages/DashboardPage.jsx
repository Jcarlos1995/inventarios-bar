import { useAuthStore } from '../store/authStore';
import { ROLE_LABELS } from '../utils/roles';

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-gray-800">
        Bienvenido, {user?.name}
      </h2>
      <p className="mb-6 text-gray-600">
        Rol: {ROLE_LABELS[user?.role] || user?.role}
      </p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-500">Productos</p>
          <p className="text-2xl font-bold">0</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-500">Stock bajo</p>
          <p className="text-2xl font-bold text-amber-600">0</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-500">Ventas hoy</p>
          <p className="text-2xl font-bold">0</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-500">Ingresos hoy</p>
          <p className="text-2xl font-bold">$0</p>
        </div>
      </div>
      <p className="mt-8 text-gray-500">Módulo Dashboard - pendiente implementar</p>
    </div>
  );
}
