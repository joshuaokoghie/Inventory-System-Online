// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

// Both values are public by design. The publishable key only lets a browser
// talk to Supabase; what a signed-in user can read or change is decided by Row
// Level Security in the database. Override at build time with REACT_APP_ vars.
export const SUPABASE_URL =
  process.env.REACT_APP_SUPABASE_URL || 'https://vbrxwfaesrgowmzjmpco.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_LRhiD3EhtYgTAWkK2YICpw_McZT7NJD';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true },
});
