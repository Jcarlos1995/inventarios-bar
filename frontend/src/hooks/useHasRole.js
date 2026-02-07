import { useAuthStore } from '../store/authStore';

/**
 * Hook para verificar si el usuario tiene uno de los roles permitidos
 */
export function useHasRole(allowedRoles = []) {
  const user = useAuthStore((state) => state.user);
  if (!user) return false;
  return allowedRoles.includes(user.role);
}
