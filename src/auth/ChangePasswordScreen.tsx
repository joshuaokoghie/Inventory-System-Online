// src/auth/ChangePasswordScreen.tsx
//
// Shown after signing in with a temporary password (a new account, or one the
// main admin has reset). The app opens once a new password is set.
import React, { useState } from 'react';
import { Alert, Box, Button, CircularProgress, Container, Paper, TextField, Typography } from '@mui/material';
import { supabase } from '../lib/supabase';
import { signOut } from '../lib/apiAuth';

export const MIN_PASSWORD_LENGTH = 8;

const ChangePasswordScreen: React.FC<{ email: string }> = ({ email }) => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({
      password,
      data: { must_change_password: false },
    });
    setLoading(false);
    if (updateError) {
      setError(/same/i.test(updateError.message) ? 'Choose a password different from the temporary one.' : updateError.message);
    }
    // On success Supabase updates the session and the app opens.
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', p: 2 }}>
      <Container maxWidth="sm">
        <Paper elevation={24} sx={{ p: 4, borderRadius: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold' }} gutterBottom>Choose your password</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            You signed in as {email} with a temporary password. Set your own password to continue.
          </Typography>
          <Box component="form" onSubmit={handleSubmit}>
            <TextField fullWidth margin="normal" type="password" label="New password" autoComplete="new-password"
              value={password} onChange={(e) => setPassword(e.target.value)} required disabled={loading}
              helperText={`At least ${MIN_PASSWORD_LENGTH} characters`} />
            <TextField fullWidth margin="normal" type="password" label="Repeat new password" autoComplete="new-password"
              value={confirm} onChange={(e) => setConfirm(e.target.value)} required disabled={loading} />
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            <Box sx={{ display: 'flex', gap: 1, mt: 3 }}>
              <Button type="submit" variant="contained" size="large" disabled={loading} sx={{ flex: 1 }}>
                {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Save password'}
              </Button>
              <Button onClick={signOut} disabled={loading}>Sign out</Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default ChangePasswordScreen;
