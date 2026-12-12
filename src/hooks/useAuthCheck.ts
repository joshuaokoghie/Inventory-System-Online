import { useOptionalAuth } from '../auth/AuthGate';

// Everyone inside the app has signed in as a branch admin or the main admin
// (AuthGate shows nothing else), so admin-only controls are always available.
// What each admin may change is enforced by the server and the database.
export const useAuthCheck = () => {
  const auth = useOptionalAuth();
  const isAdmin = !!auth;

  return {
    isAdmin,
    checkingAuth: false,
    checkAdminAuth: async (): Promise<boolean> => isAdmin
  };
};
