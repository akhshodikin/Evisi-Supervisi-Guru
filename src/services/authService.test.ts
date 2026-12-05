import { describe, it, expect, beforeEach } from 'bun:test';
import {
  getRegisteredUsers,
  findRegisteredUserByEmail,
  authenticateWithCredentials,
  updateStoredCredentials,
  resetStoredCredentials,
  getStoredCredentials,
  DEFAULT_LOGIN_CREDENTIALS
} from './authService';
import { INITIAL_SETTINGS, INITIAL_TEACHERS } from '../data/initialData';

describe('authService', () => {
  it('should return only Kepala Sekolah and Admin in registered users', () => {
    const users = getRegisteredUsers(INITIAL_SETTINGS, INITIAL_TEACHERS);
    expect(users.length).toBe(2);

    // Check Kepala Sekolah
    const ks = users.find(u => u.role === 'kepala_sekolah' && u.email === 'akh.shodikin@gmail.com');
    expect(ks).toBeDefined();
    expect(ks?.name).toBe(INITIAL_SETTINGS.principalName);
    expect(ks?.nip).toBe(INITIAL_SETTINGS.principalNip);

    // Check Admin
    const admin = users.find(u => u.role === 'admin');
    expect(admin).toBeDefined();
    expect(admin?.email).toBe('admin@sdnkandangan1.sch.id');

    // Pengawas and Guru should not be in login list
    expect(users.find(u => u.role === 'pengawas')).toBeUndefined();
    expect(users.find(u => u.role === 'guru')).toBeUndefined();
  });

  it('should find registered user by email regardless of case or spaces', () => {
    // Normal email
    const user1 = findRegisteredUserByEmail('akh.shodikin@gmail.com', INITIAL_SETTINGS, INITIAL_TEACHERS);
    expect(user1).not.toBeNull();
    expect(user1?.role).toBe('kepala_sekolah');

    // Uppercase email
    const user2 = findRegisteredUserByEmail('AKH.SHODIKIN@GMAIL.COM', INITIAL_SETTINGS, INITIAL_TEACHERS);
    expect(user2).not.toBeNull();
    expect(user2?.email).toBe('akh.shodikin@gmail.com');

    // Admin email with whitespace
    const user3 = findRegisteredUserByEmail('  admin@sdnkandangan1.sch.id  ', INITIAL_SETTINGS, INITIAL_TEACHERS);
    expect(user3).not.toBeNull();
    expect(user3?.role).toBe('admin');

    // Removed teacher email should return null
    const teacherUser = findRegisteredUserByEmail('pireliya9@gmail.com', INITIAL_SETTINGS, INITIAL_TEACHERS);
    expect(teacherUser).toBeNull();
  });

  it('should return null for unregistered email', () => {
    const user = findRegisteredUserByEmail('unknown.user@example.com', INITIAL_SETTINGS, INITIAL_TEACHERS);
    expect(user).toBeNull();
  });

  describe('username and password credentials', () => {
    beforeEach(() => {
      if (typeof globalThis.localStorage === 'undefined') {
        const store = new Map<string, string>();
        (globalThis as any).localStorage = {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => { store.set(k, v); },
          removeItem: (k: string) => { store.delete(k); },
          clear: () => { store.clear(); }
        };
      }
      resetStoredCredentials();
    });

    it('should authenticate with default admin / admin123 credentials', () => {
      const creds = getStoredCredentials();
      expect(creds.username).toBe(DEFAULT_LOGIN_CREDENTIALS.username);
      expect(creds.password).toBe(DEFAULT_LOGIN_CREDENTIALS.password);

      const user = authenticateWithCredentials('admin', 'admin123', INITIAL_SETTINGS);
      expect(user).not.toBeNull();
      expect(user?.username).toBe('admin');
      expect(user?.loginMethod).toBe('credentials');

      const wrongPass = authenticateWithCredentials('admin', 'wrongpass', INITIAL_SETTINGS);
      expect(wrongPass).toBeNull();
    });

    it('should allow updating username and password and authenticating with new credentials', () => {
      const failWrongCurrent = updateStoredCredentials('salah', 'kepsek', 'baru1234');
      expect(failWrongCurrent.success).toBe(false);

      const ok = updateStoredCredentials('admin123', 'kepsek_tosari', 'rahasia2026');
      expect(ok.success).toBe(true);
      expect(ok.credentials?.username).toBe('kepsek_tosari');

      // Old credentials should fail
      expect(authenticateWithCredentials('admin', 'admin123', INITIAL_SETTINGS)).toBeNull();
      // New credentials should succeed
      const loggedIn = authenticateWithCredentials('kepsek_tosari', 'rahasia2026', INITIAL_SETTINGS);
      expect(loggedIn).not.toBeNull();
      expect(loggedIn?.username).toBe('kepsek_tosari');
    });

    it('should authenticate Guru across managed schools using NIP as username and password', () => {
      // School 1 teacher (SDN Kandangan I)
      const guru1 = authenticateWithCredentials('199906092024212038', '199906092024212038', INITIAL_SETTINGS);
      expect(guru1).not.toBeNull();
      expect(guru1?.role).toBe('guru');
      expect(guru1?.name).toBe('Ireliya Austina Prahesti');
      expect(guru1?.schoolId).toBe('kandangan-1');

      // School 2 teacher (SDN Sedaeng I Tosari)
      const guru2 = authenticateWithCredentials('199510052024212051', '199510052024212051', INITIAL_SETTINGS);
      expect(guru2).not.toBeNull();
      expect(guru2?.role).toBe('guru');
      expect(guru2?.name).toBe('Anggun Puspita Sari');
      expect(guru2?.schoolId).toBe('kandangan-2');

      // Wrong password for NIP should fail
      expect(authenticateWithCredentials('199510052024212051', 'salah', INITIAL_SETTINGS)).toBeNull();
    });
  });
});
