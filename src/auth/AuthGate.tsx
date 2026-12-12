// src/auth/AuthGate.tsx
//
// Nothing in the app is shown until an admin has signed in with Supabase Auth
// and their account is linked to a pharmacy. Replaces the old access-code
// screen (Gatekeeper).
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { Box, Button, CircularProgress, Paper, Typography } from '@mui/material';
import { supabase } from '../lib/supabase';
import { API_BASE_URL, clearLegacyAuthStorage, signOut } from '../lib/apiAuth';
import LoginScreen from './LoginScreen';
import ChangePasswordScreen from './ChangePasswordScreen';

export type AdminRole = 'main_admin' | 'branch_admin';

export interface Profile {
  id: string;
  email: string | null;
  username: string | null;
  role: AdminRole;
  homePharmacyId: string | null;
  pharmacy: { id: string; name: string; location: string } | null;
  canResetPasswords: boolean;
}

interface AuthContextValue {
  session: Session;
  profile: Profile;
  isMainAdmin: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthGate>');
  return ctx;
};

export const useOptionalAuth = (): AuthContextValue | null => useContext(AuthContext);

const background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

const FullScreen: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background, p: 2 }}>
    {children}
  </Box>
);

const AuthGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    clearLegacyAuthStorage();
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => setSession(newSession));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;

  const loadProfile = useCallback(async () => {
    setProfile(null);
    setProfileError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`);
      const body = await response.json().catch(() => ({}));
      if (response.status === 401) {
        await signOut();
        return;
      }
      if (!response.ok || !body.success) {
        setProfileError(body.error || `The server answered ${response.status}.`);
        return;
      }
      setProfile(body.data);
    } catch {
      setProfileError("Can't reach the server. Check the internet connection and try again.");
    }
  }, []);

  // Load the profile once per signed-in user (not on every token refresh).
  useEffect(() => {
    if (userId) loadProfile();
    else setProfile(null);
  }, [userId, loadProfile]);

  if (session === undefined) {
    return (
      <FullScreen>
        <CircularProgress sx={{ color: 'white' }} />
      </FullScreen>
    );
  }

  if (!session) return <LoginScreen />;

  if (session.user.user_metadata?.must_change_password === true) {
    return <ChangePasswordScreen email={session.user.email ?? ''} />;
  }

  if (profileError) {
    return (
      <FullScreen>
        <Paper sx={{ p: 4, maxWidth: 440, textAlign: 'center', borderRadius: 4 }}>
          <Typography variant="h6" gutterBottom>Can't open the pharmacy</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>{profileError}</Typography>
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
            <Button variant="contained" onClick={loadProfile}>Try again</Button>
            <Button onClick={signOut}>Sign out</Button>
          </Box>
        </Paper>
      </FullScreen>
    );
  }

  if (!profile) {
    return (
      <FullScreen>
        <Box sx={{ textAlign: 'center', color: 'white' }}>
          <CircularProgress sx={{ color: 'white', mb: 2 }} />
          <Typography>Opening Solomon Medicals…</Typography>
        </Box>
      </FullScreen>
    );
  }

  return (
    <AuthContext.Provider value={{ session, profile, isMainAdmin: profile.role === 'main_admin', signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthGate;
