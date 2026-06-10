// Authentication utilities with password hashing

// Password hashing using SHA-256
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Account storage utilities
const ACC_KEY = 'campus_accounts_v1';
const SESS_KEY = 'campus_session_v1';

export interface StoredAccount {
  roll: string;
  student_name: string;
  createdAt: string;
  passwordHash: string;
}

export interface Session {
  roll: string;
  student_name: string;
  createdAt?: string;
  loginAt?: string;
}

export function loadAccounts(): Record<string, StoredAccount> {
  try {
    return JSON.parse(localStorage.getItem(ACC_KEY) || '{}');
  } catch (e) {
    return {};
  }
}

export function saveAccounts(accounts: Record<string, StoredAccount>) {
  localStorage.setItem(ACC_KEY, JSON.stringify(accounts));
}

export function setSession(session: Session) {
  sessionStorage.setItem(SESS_KEY, JSON.stringify(session));
}

export function getSession(): Session | null {
  try {
    return JSON.parse(sessionStorage.getItem(SESS_KEY) || 'null');
  } catch (e) {
    return null;
  }
}

export function clearSession() {
  sessionStorage.removeItem(SESS_KEY);
}