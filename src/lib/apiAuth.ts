// src/lib/apiAuth.ts
import { supabase } from './supabase';

export const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || 'https://inventory-system-server-jh79.onrender.com/api';

// The main admin can work on any branch; the chosen one is remembered on this
// device and sent with every request. The server ignores it for branch admins.
const SELECTED_PHARMACY_KEY = 'selectedPharmacyId';

export const getSelectedPharmacyId = (): string | null => localStorage.getItem(SELECTED_PHARMACY_KEY);

export const setSelectedPharmacyId = (pharmacyId: string | null): void => {
  if (pharmacyId) localStorage.setItem(SELECTED_PHARMACY_KEY, pharmacyId);
  else localStorage.removeItem(SELECTED_PHARMACY_KEY);
};

// The app calls the API with plain fetch() in many places. Instead of changing
// each call, every request to API_BASE_URL gets the signed-in user's Supabase
// access token (refreshed automatically) and the chosen branch. Requests to
// any other address are left untouched.
let installed = false;

export function installApiAuth(): void {
  if (installed) return;
  installed = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (!url.startsWith(API_BASE_URL)) {
      return originalFetch(input, init);
    }

    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      headers.set('Authorization', `Bearer ${data.session.access_token}`);
    } else {
      headers.delete('Authorization');
    }

    const pharmacyId = getSelectedPharmacyId();
    if (pharmacyId) headers.set('x-pharmacy-id', pharmacyId);

    return originalFetch(input, { ...init, headers });
  };
}

// Removes what the old login and access-code screen left in the browser.
export function clearLegacyAuthStorage(): void {
  ['authToken', 'auth_token', 'username'].forEach((key) => localStorage.removeItem(key));
  sessionStorage.removeItem('gatekeeper_verified');
}

// Signs out of Supabase and forgets this device's branch choice.
export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
  setSelectedPharmacyId(null);
  clearLegacyAuthStorage();
}
