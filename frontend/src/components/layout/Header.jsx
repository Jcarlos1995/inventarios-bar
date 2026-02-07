import { useAuthStore } from '../../store/authStore';
import { ROLE_LABELS } from '../../utils/roles';

export function Header() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6 shadow-sm">
      <h1 className="text-lg font-semibold text-gray-800">Sistema de Inventarios</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600">{user?.name}</span>
        <span className="rounded bg-amber-100 px-2 py-1 text-xs text-amber-800">
          {ROLE_LABELS[user?.role] || user?.role}
        </span>
        <button
          onClick={logout}
          className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
        >
          Salir
        </button>
      </div>
    </header>
  );
}
