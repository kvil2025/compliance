import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock de localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value.toString(); },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock de document.cookie
let cookieStore: string = '';
Object.defineProperty(document, 'cookie', {
  get: () => cookieStore,
  set: (val: string) => {
    if (!val) {
      cookieStore = '';
      return;
    }
    if (val.includes('=')) {
      const [key, part] = val.split('=');
      const value = part.split(';')[0];
      if (val.includes('expires=Thu, 01 Jan 1970')) {
        const cookies = cookieStore.split('; ').filter(c => c && !c.startsWith(key + '='));
        cookieStore = cookies.join('; ');
      } else {
        const cookies = cookieStore.split('; ').filter(c => c && !c.startsWith(key + '='));
        cookies.push(`${key}=${value}`);
        cookieStore = cookies.join('; ');
      }
    } else {
      cookieStore = '';
    }
  },
  configurable: true,
});

// Mock para Firebase en lib/firebase
vi.mock('@/lib/firebase', () => ({
  auth: {
    currentUser: null,
  },
  db: {},
}));

vi.mock('firebase/auth', () => ({
  getAuth: () => ({}),
  signInWithPopup: vi.fn(),
  signOut: vi.fn(() => Promise.resolve()),
  onAuthStateChanged: vi.fn((auth, callback) => {
    callback(null);
    return () => {};
  }),
  GoogleAuthProvider: class {},
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  query: vi.fn(),
  getDocs: vi.fn(() => Promise.resolve({ empty: true, docs: [] })),
  doc: vi.fn(),
  getDoc: vi.fn(() => Promise.resolve({ exists: () => false, data: () => null })),
  setDoc: vi.fn(() => Promise.resolve()),
  updateDoc: vi.fn(() => Promise.resolve()),
  deleteDoc: vi.fn(() => Promise.resolve()),
  serverTimestamp: () => new Date(),
  orderBy: vi.fn(),
  where: vi.fn(),
}));
