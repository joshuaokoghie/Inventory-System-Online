import { useOptionalAuth } from '../auth/AuthGate';

// As in the original design, adding, editing and deleting products is for the
// owner (main admin) only. The worker (branch admin) sees Inventory read-only.
// The server enforces the same rule.
export const useAuthCheck = () => {
  const isAdmin = useOptionalAuth()?.isMainAdmin ?? false;

  return {
    isAdmin,
    checkingAuth: false,
    checkAdminAuth: async (): Promise<boolean> => isAdmin
  };
};
