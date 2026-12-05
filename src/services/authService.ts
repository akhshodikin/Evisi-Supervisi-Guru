import { AuthUser, SchoolSettings, Teacher, UserRole } from '../types';

export const getRegisteredUsers = (settings: SchoolSettings, teachers: Teacher[]): AuthUser[] => {
  const users: AuthUser[] = [
    // 1. Kepala Sekolah (Akun Resmi & Email Utama)
    {
      email: 'akh.shodikin@gmail.com',
      name: settings.principalName || 'AKHMAD SHODIKIN, M.Pd',
      role: 'kepala_sekolah' as UserRole,
      nip: settings.principalNip || '198503182009031009',
      title: 'Kepala Sekolah (Penilai Utama)',
      loginMethod: 'email'
    },
    {
      email: 'akh.shodikin@admin.belajar.id',
      name: settings.principalName || 'AKHMAD SHODIKIN, M.Pd',
      role: 'kepala_sekolah' as UserRole,
      nip: settings.principalNip || '198503182009031009',
      title: settings.principalTitle ? `${settings.principalTitle} (Akun Belajar.id)` : 'Kepala Sekolah (Akun Belajar.id)',
      loginMethod: 'email'
    },
    // 2. Administrator Sistem
    {
      email: 'admin@sdnkandangan1.sch.id',
      name: 'Administrator SIGUR SD',
      role: 'admin' as UserRole,
      title: 'Admin Sistem & Data Supervisi',
      loginMethod: 'email'
    },
    {
      email: 'admin@sigur-sd.id',
      name: 'Administrator SIGUR SD',
      role: 'admin' as UserRole,
      title: 'Admin Sistem & Data Supervisi',
      loginMethod: 'email'
    },
    // 3. Pengawas Pembina SD
    {
      email: 'syamsul.hadi@pengawas.belajar.id',
      name: settings.supervisorName || 'SYAMSUL HADI, S.Pd.',
      role: 'pengawas' as UserRole,
      nip: settings.supervisorNip || '196703211992021001',
      title: 'Pengawas Pembina SD Kec. Tosari',
      loginMethod: 'email'
    },
  ];

  // 4. Dewan Guru dari Master Data Guru
  teachers.forEach(teacher => {
    if (teacher.email && teacher.email.trim()) {
      users.push({
        email: teacher.email.trim().toLowerCase(),
        name: teacher.name,
        role: 'guru' as UserRole,
        nip: teacher.nip,
        teacherId: teacher.id,
        title: `${teacher.type} - ${teacher.classSubject}`,
        loginMethod: 'email'
      });
    }
  });

  return users;
};

export const findRegisteredUserByEmail = (
  email: string,
  settings: SchoolSettings,
  teachers: Teacher[]
): AuthUser | null => {
  const cleanEmail = email.trim().toLowerCase();
  const allUsers = getRegisteredUsers(settings, teachers);
  const found = allUsers.find(u => u.email.toLowerCase() === cleanEmail);
  return found || null;
};

// ==========================================
// USERNAME & PASSWORD AUTHENTICATION
// ==========================================

export interface LoginCredentials {
  username: string;
  password: string;
  updatedAt?: string;
}

export const CREDENTIALS_STORAGE_KEY = 'SIGUR_AUTH_CREDENTIALS_V1';

export const DEFAULT_LOGIN_CREDENTIALS: LoginCredentials = {
  username: 'admin',
  password: 'admin123'
};

export const getStoredCredentials = (): LoginCredentials => {
  if (typeof localStorage === 'undefined') {
    return { ...DEFAULT_LOGIN_CREDENTIALS };
  }
  try {
    const raw = localStorage.getItem(CREDENTIALS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LoginCredentials>;
      if (parsed.username && parsed.password) {
        return {
          username: parsed.username,
          password: parsed.password,
          updatedAt: parsed.updatedAt
        };
      }
    }
  } catch (e) {
    console.error('Failed to read stored credentials', e);
  }
  return { ...DEFAULT_LOGIN_CREDENTIALS };
};

export const authenticateWithCredentials = (
  username: string,
  password: string,
  settings: SchoolSettings
): AuthUser | null => {
  const stored = getStoredCredentials();
  const cleanUser = username.trim();
  if (cleanUser === stored.username && password === stored.password) {
    return {
      email: 'akh.shodikin@gmail.com',
      username: stored.username,
      name: settings.principalName || 'AKHMAD SHODIKIN, M.Pd',
      role: 'kepala_sekolah',
      nip: settings.principalNip || '198503182009031009',
      title: `Administrator / Kepala Sekolah (@${stored.username})`,
      loginMethod: 'credentials'
    };
  }
  return null;
};

export const updateStoredCredentials = (
  currentPassword: string,
  newUsername: string,
  newPassword: string
): { success: boolean; message: string; credentials?: LoginCredentials } => {
  const stored = getStoredCredentials();

  if (currentPassword !== stored.password) {
    return {
      success: false,
      message: 'Password saat ini tidak sesuai.'
    };
  }

  const trimmedUsername = newUsername.trim();
  if (trimmedUsername.length < 3) {
    return {
      success: false,
      message: 'Username baru minimal terdiri dari 3 karakter.'
    };
  }

  if (/\s/.test(trimmedUsername)) {
    return {
      success: false,
      message: 'Username tidak boleh mengandung spasi.'
    };
  }

  if (newPassword.length < 4) {
    return {
      success: false,
      message: 'Password baru minimal terdiri dari 4 karakter.'
    };
  }

  const updated: LoginCredentials = {
    username: trimmedUsername,
    password: newPassword,
    updatedAt: new Date().toISOString()
  };

  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(CREDENTIALS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save updated credentials', e);
      return {
        success: false,
        message: 'Gagal menyimpan kredensial ke penyimpanan lokal.'
      };
    }
  }

  return {
    success: true,
    message: `Username (@${updated.username}) dan password berhasil diperbarui.`,
    credentials: updated
  };
};

export const resetStoredCredentials = (): LoginCredentials => {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(CREDENTIALS_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to reset credentials', e);
    }
  }
  return { ...DEFAULT_LOGIN_CREDENTIALS };
};
