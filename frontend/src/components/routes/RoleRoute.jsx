import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { canAccess } from '../../utils/roles';

/**
 * Protege rutas según el rol del usuario.
 * Si no tiene acceso, redirige a la página principal permitida.
 */
export function RoleRoute({ children, path }) {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => !!state.token);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!user) {
    return null; // Esperando hidratación
  }

  if (!canAccess(user.role, path || location.pathname)) {
    // Redirigir a la primera ruta permitida
    const allowedPaths = {
      ADMIN: '/users',
      MANAGER: '/products',
      ALMACENERO: '/inventory',
      VENTAS: '/sales',
      MANTENIMIENTO: '/products', // Acceso total, redirige a productos por defecto
    };
    const redirect = allowedPaths[user.role] || '/';
    return <Navigate to={redirect} replace />;
  }

  return children;
}
