/**
 * Jerarquía de roles del sistema
 * ADMIN > MANAGER > ALMACENERO > VENTAS
 * MANTENIMIENTO: acceso total
 *
 * Permisos:
 * - ADMIN: solo registro/gestión de usuarios
 * - MANAGER: gestión (productos, inventario, proveedores, reportes)
 * - ALMACENERO: solo inventario
 * - VENTAS: solo ventas
 * - MANTENIMIENTO: acceso a todo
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

export const ROLE_HIERARCHY = [ROLES.ADMIN, ROLES.MANAGER, ROLES.ALMACENERO, ROLES.VENTAS];

/** Roles que pueden gestionar usuarios */
export const CAN_MANAGE_USERS = [ROLES.ADMIN, ROLES.MANTENIMIENTO];

/** Roles que pueden gestionar productos */
export const CAN_MANAGE_PRODUCTS = [ROLES.MANAGER, ROLES.MANTENIMIENTO];
export const CAN_MANAGE_INVENTORY = [ROLES.MANAGER, ROLES.ALMACENERO, ROLES.MANTENIMIENTO];
export const CAN_MANAGE_SUPPLIERS = [ROLES.MANAGER, ROLES.MANTENIMIENTO];
export const CAN_VIEW_REPORTS = [ROLES.MANAGER, ROLES.MANTENIMIENTO];

/** Roles que pueden realizar ventas */
export const CAN_SALE = [ROLES.MANAGER, ROLES.VENTAS, ROLES.MANTENIMIENTO];

export const hasRoleOrAbove = (userRole, requiredRole) => {
  const userIndex = ROLE_HIERARCHY.indexOf(userRole);
  const requiredIndex = ROLE_HIERARCHY.indexOf(requiredRole);
  return userIndex >= 0 && userIndex <= requiredIndex;
};
