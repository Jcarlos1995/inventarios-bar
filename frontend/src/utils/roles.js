/**
 * Jerarquía y permisos de roles en el frontend
 * MANTENIMIENTO: acceso total
 */
export const ROLES = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  ALMACENERO: 'ALMACENERO',
  VENTAS: 'VENTAS',
  MANTENIMIENTO: 'MANTENIMIENTO',
};

export const ROLE_LABELS = {
  ADMIN: 'Administrador',
  MANAGER: 'Gerente',
  ALMACENERO: 'Almacenero',
  VENTAS: 'Ventas',
  MANTENIMIENTO: 'Mantenimiento',
};

/** Menús y rutas visibles por rol. MANTENIMIENTO tiene acceso a todo */
export const ROUTES_BY_ROLE = {
  ADMIN: ['/', '/users', '/design-skills'],
  MANAGER: ['/', '/products', '/inventory', '/suppliers', '/reports', '/design-skills'],
  ALMACENERO: ['/', '/inventory', '/design-skills'],
  VENTAS: ['/', '/sales', '/design-skills'],
  MANTENIMIENTO: ['/', '/users', '/products', '/inventory', '/sales', '/suppliers', '/reports', '/design-skills'],
};

export const canAccess = (userRole, path) => {
  // MANTENIMIENTO tiene acceso total
  if (userRole === ROLES.MANTENIMIENTO) return true;
  const allowedPaths = ROUTES_BY_ROLE[userRole];
  if (!allowedPaths) return false;
  const normalizedPath = path || '/';
  if (normalizedPath === '/') return true;
  return allowedPaths.some((p) => normalizedPath === p || normalizedPath.startsWith(p + '/'));
};
