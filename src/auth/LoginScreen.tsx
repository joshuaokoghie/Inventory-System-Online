// src/auth/LoginScreen.tsx
import React, { useState } from 'react';
import {
  Alert, Box, Button, CircularProgress, Container, Fade, IconButton, InputAdornment, Paper, TextField, Typography,
} from '@mui/material';
import { Email, Lock, LocalPharmacy, Visibility, VisibilityOff } from '@mui/icons-material';
import { supabase } from '../lib/supabase';

const gradient = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

const friendlyError = (message: string): string => {
  if (/invalid login credentials/i.test(message)) return 'Wrong email or password.';
  if (/email not confirmed/i.test(message)) return 'This account is not activated yet. Ask the main administrator.';
  if (/fetch|network/i.test(message)) return "Can't reach the server. Check the internet connection and try again.";
  return message;
};

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInError) setError(friendlyError(signInError.message));
    setLoading(false);
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: gradient, p: 2 }}>
      <Fade in timeout={500}>
        <Container maxWidth="sm">
          <Paper elevation={24} sx={{ p: 4, textAlign: 'center', borderRadius: 4, background: 'rgba(255,255,255,0.95)' }}>
            <Box sx={{ mb: 4 }}>
              <LocalPharmacy sx={{ fontSize: 64, color: 'white', mb: 2, background: gradient, borderRadius: '50%', p: 2 }} />
              <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                Sign in
              </Typography>
              <Typography color="text.secondary">Solomon Medicals &amp; Stores</Typography>
            </Box>

            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                margin="normal"
                required
                disabled={loading}
                InputProps={{ startAdornment: <Email sx={{ color: 'text.secondary', mr: 1 }} /> }}
              />
              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                margin="normal"
                required
                disabled={loading}
                InputProps={{
                  startAdornment: <Lock sx={{ color: 'text.secondary', mr: 1 }} />,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton aria-label="Show or hide password" onClick={() => setShowPassword((v) => !v)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              {error && <Alert severity="error" sx={{ mt: 2, borderRadius: 2, textAlign: 'left' }}>{error}</Alert>}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading || !email.trim() || !password}
                sx={{ mt: 3, py: 1.5, fontWeight: 'bold', borderRadius: 2, background: gradient, minHeight: 48 }}
              >
                {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Sign in'}
              </Button>
            </Box>

            <Box sx={{ mt: 4, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Forgot your password? Ask the main administrator to reset it.
              </Typography>
            </Box>
          </Paper>
        </Container>
      </Fade>
    </Box>
  );
};

export default LoginScreen;
