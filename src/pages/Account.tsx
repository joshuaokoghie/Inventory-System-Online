// pages/Account.tsx
//
// Signed-in admin's account page. Sign-in itself happens in auth/AuthGate.
// - Everyone: who they are, which branch, change password, sign out.
// - Main admin: every admin account, and a password reset for branch admins.
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, Container, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, IconButton, Paper, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography,
} from '@mui/material';
import { ContentCopy, Logout, Person, Refresh, VpnKey } from '@mui/icons-material';
import { useAuth } from '../auth/AuthGate';
import { MIN_PASSWORD_LENGTH } from '../auth/ChangePasswordScreen';
import { supabase } from '../lib/supabase';
import { API_BASE_URL } from '../lib/apiAuth';

interface AccountRow {
  id: string;
  email: string | null;
  username: string | null;
  role: 'main_admin' | 'branch_admin';
  pharmacyId: string | null;
  pharmacyName: string | null;
  lastSignInAt: string | null;
}

const roleLabel = (role: string) => (role === 'main_admin' ? 'Main administrator' : 'Branch administrator');

const ChangePasswordForm: React.FC<{ email: string }> = ({ email }) => {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (next.length < MIN_PASSWORD_LENGTH) {
      setMessage({ type: 'error', text: `Use at least ${MIN_PASSWORD_LENGTH} characters.` });
      return;
    }
    if (next !== confirm) {
      setMessage({ type: 'error', text: 'The two new passwords do not match.' });
      return;
    }
    setBusy(true);
    // Check the current password first, so an unattended signed-in screen
    // can't be used to take over the account.
    const check = await supabase.auth.signInWithPassword({ email, password: current });
    if (check.error) {
      setBusy(false);
      setMessage({ type: 'error', text: 'Your current password is wrong.' });
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: next, data: { must_change_password: false } });
    setBusy(false);
    if (error) {
      setMessage({ type: 'error', text: /same/i.test(error.message) ? 'Choose a password different from the current one.' : error.message });
      return;
    }
    setCurrent('');
    setNext('');
    setConfirm('');
    setMessage({ type: 'success', text: 'Password changed.' });
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ maxWidth: 420 }}>
      <TextField fullWidth margin="dense" type="password" label="Current password" autoComplete="current-password"
        value={current} onChange={(e) => setCurrent(e.target.value)} required disabled={busy} />
      <TextField fullWidth margin="dense" type="password" label="New password" autoComplete="new-password"
        value={next} onChange={(e) => setNext(e.target.value)} required disabled={busy}
        helperText={`At least ${MIN_PASSWORD_LENGTH} characters`} />
      <TextField fullWidth margin="dense" type="password" label="Repeat new password" autoComplete="new-password"
        value={confirm} onChange={(e) => setConfirm(e.target.value)} required disabled={busy} />
      {message && <Alert severity={message.type} sx={{ mt: 1 }}>{message.text}</Alert>}
      <Button type="submit" variant="contained" sx={{ mt: 2 }} disabled={busy} startIcon={<VpnKey />}>
        {busy ? <CircularProgress size={20} sx={{ color: 'white' }} /> : 'Change password'}
      </Button>
    </Box>
  );
};

const AccountsPanel: React.FC<{ canReset: boolean }> = ({ canReset }) => {
  const [accounts, setAccounts] = useState<AccountRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<AccountRow | null>(null);
  const [resetting, setResetting] = useState(false);
  const [result, setResult] = useState<{ account: AccountRow; password: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/accounts`);
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.error || `The server answered ${response.status}.`);
      setAccounts(body.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the accounts.');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const reset = async () => {
    if (!confirming) return;
    setResetting(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/accounts/${confirming.id}/reset-password`, { method: 'POST' });
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.error || `The server answered ${response.status}.`);
      setResult({ account: confirming, password: body.data.temporaryPassword });
      setCopied(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reset the password.');
    } finally {
      setResetting(false);
      setConfirming(null);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="h6">Administrator accounts</Typography>
        <IconButton onClick={load} aria-label="Reload accounts"><Refresh /></IconButton>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Each branch has one administrator who can only see and change that branch.
        {canReset ? ' If a branch administrator forgets their password, reset it here and give them the temporary password.' : ''}
      </Typography>
      {!canReset && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Password resets are not switched on for this server yet.
        </Alert>
      )}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {!accounts && !error && <CircularProgress size={24} />}
      {accounts && (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Account</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Branch</TableCell>
                <TableCell>Last sign-in</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {accounts.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{a.username || a.email || '—'}</Typography>
                    {a.username && a.email && <Typography variant="caption" color="text.secondary">{a.email}</Typography>}
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={roleLabel(a.role)} color={a.role === 'main_admin' ? 'primary' : 'default'} />
                  </TableCell>
                  <TableCell>{a.role === 'main_admin' ? 'All branches' : a.pharmacyName || a.pharmacyId}</TableCell>
                  <TableCell>{a.lastSignInAt ? new Date(a.lastSignInAt).toLocaleString() : 'Never'}</TableCell>
                  <TableCell align="right">
                    {a.role === 'branch_admin' && canReset && (
                      <Button size="small" onClick={() => setConfirming(a)}>Reset password</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}

      <Dialog open={!!confirming} onClose={() => !resetting && setConfirming(null)}>
        <DialogTitle>Reset password?</DialogTitle>
        <DialogContent>
          <Typography>
            {confirming?.username || confirming?.email} ({confirming?.pharmacyName}) gets a temporary password.
            Their old password stops working, and they must choose a new one after signing in.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(null)} disabled={resetting}>Cancel</Button>
          <Button variant="contained" color="warning" onClick={reset} disabled={resetting}>
            {resetting ? <CircularProgress size={20} /> : 'Reset password'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!result} onClose={() => setResult(null)}>
        <DialogTitle>Temporary password</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            Give this to {result?.account.username || result?.account.email}. It is shown only once.
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.5, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Typography sx={{ fontFamily: 'monospace', fontSize: 18, flex: 1, wordBreak: 'break-all' }}>{result?.password}</Typography>
            <Tooltip title={copied ? 'Copied' : 'Copy'}>
              <IconButton onClick={() => { if (result) { navigator.clipboard.writeText(result.password); setCopied(true); } }}>
                <ContentCopy />
              </IconButton>
            </Tooltip>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setResult(null)}>Done</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

const Account: React.FC = () => {
  const { session, profile, isMainAdmin, signOut } = useAuth();
  const email = session.user.email ?? profile.email ?? '';

  return (
    <Container maxWidth="md" sx={{ py: { xs: 2, sm: 4 } }}>
      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Person sx={{ fontSize: 48, color: 'primary.main' }} />
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>{profile.username || email}</Typography>
            <Typography color="text.secondary">{email}</Typography>
            <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={roleLabel(profile.role)} color={isMainAdmin ? 'primary' : 'default'} size="small" />
              <Chip label={isMainAdmin ? 'All branches' : profile.pharmacy?.name || profile.homePharmacyId || ''} size="small" variant="outlined" />
            </Box>
          </Box>
          <Button variant="outlined" color="error" startIcon={<Logout />} onClick={signOut}>Sign out</Button>
        </Box>
      </Paper>

      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Change password</Typography>
        <ChangePasswordForm email={email} />
      </Paper>

      {isMainAdmin && (
        <Paper sx={{ p: { xs: 2, sm: 3 } }}>
          <AccountsPanel canReset={profile.canResetPasswords} />
          <Divider sx={{ my: 2 }} />
          <Typography variant="body2" color="text.secondary">
            New administrator accounts are added by the developer with the account script.
          </Typography>
        </Paper>
      )}
    </Container>
  );
};

export default Account;
