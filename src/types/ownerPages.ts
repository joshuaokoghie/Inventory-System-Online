import { PageType } from './navigation';

// Pages only the owner (main admin) can open, as in the original design: the
// server refuses their data to branch admins.
export const OWNER_ONLY_PAGES: PageType[] = ['dashboard', 'Ledger', 'admin'];
