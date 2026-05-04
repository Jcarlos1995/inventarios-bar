import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { ROUTES_BY_ROLE } from '../../utils/roles';

const navItems = [
  { to: '/', label: 'Inicio', icon: '🏠' },
  { to: '/users', label: 'Usuarios', icon: '👥', roles: ['ADMIN', 'MANTENIMIENTO'] },
  { to: '/products', label: 'Productos', icon: '🍺', roles: ['MANAGER', 'MANTENIMIENTO'] },
  { to: '/inventory', label: 'Inventario', icon: '📦', roles: ['MANAGER', 'ALMACENERO', 'MANTENIMIENTO'] },
  { to: '/sales', label: 'Ventas', icon: '💰', roles: ['MANAGER', 'VENTAS', 'MANTENIMIENTO'] },
  { to: '/suppliers', label: 'Proveedores', icon: '🚚', roles: ['MANAGER', 'MANTENIMIENTO'] },
  { to: '/reports', label: 'Reportes', icon: '📈', roles: ['MANAGER', 'MANTENIMIENTO'] },
  { to: '/design-skills', label: 'Diseño Interior', icon: '🏡' },
];

export function Sidebar() {
  const user = useAuthStore((state) => state.user);

  const filteredItems = navItems.filter((item) => {
    if (!item.roles) return true;
    return item.roles.includes(user?.role);
  });

  return (
    <aside className="w-64 bg-gray-900 text-white">
      <div className="flex h-16 items-center justify-center border-b border-gray-800">
        <span className="text-xl font-bold">Inventarios Bar</span>
      </div>
      <nav className="space-y-1 p-4">
        {filteredItems.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 transition ${
                isActive ? 'bg-amber-600 text-white' : 'text-gray-300 hover:bg-gray-800'
              }`
            }
          >
            <span className="text-lg">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
