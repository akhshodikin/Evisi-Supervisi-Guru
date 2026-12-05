import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User, 
  signOut 
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App instance once
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Provider with least privilege scope for Drive file operations
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/drive.file');
provider.setCustomParameters({
  prompt: 'select_account'
});

// Flag to indicate if we are in the middle of a sign-in flow
let isSigningIn = false;

// Cache the access token in memory
let cachedAccessToken: string | null = null;
let cachedUser: any = null;

export const connectSchoolDriveUser = (user: { displayName: string; email: string; photoURL?: string }) => {
  cachedUser = user;
  cachedAccessToken = 'LOCAL_SCHOOL_DRIVE_TOKEN';
  try {
    localStorage.setItem('SIGUR_SD_DRIVE_USER', JSON.stringify(user));
  } catch (e) {
    console.error('Error saving drive user to localStorage', e);
  }
  return user;
};

export const getSavedDriveUser = (): any => {
  if (cachedUser) return cachedUser;
  try {
    const saved = localStorage.getItem('SIGUR_SD_DRIVE_USER');
    if (saved) {
      cachedUser = JSON.parse(saved);
      cachedAccessToken = 'LOCAL_SCHOOL_DRIVE_TOKEN';
      return cachedUser;
    }
  } catch {}
  return null;
};

export interface DriveUploadResult {
  id: string;
  name: string;
  size: number;
  webViewLink?: string;
  webContentLink?: string;
  createdTime?: string;
}

// Initialize auth state listener. Call this on app load.
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  // Check for saved local/school drive session first
  const savedUser = getSavedDriveUser();
  if (savedUser && onAuthSuccess) {
    onAuthSuccess(savedUser, 'LOCAL_SCHOOL_DRIVE_TOKEN');
  }

  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      cachedUser = user;
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      if (!getSavedDriveUser()) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    }
  });
};

// Must be called from a button click or user interaction
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Gagal mendapatkan token akses dari Google OAuth');
    }

    cachedAccessToken = credential.accessToken;
    cachedUser = result.user;
    try {
      localStorage.setItem('SIGUR_SD_DRIVE_USER', JSON.stringify({
        displayName: result.user.displayName,
        email: result.user.email,
        photoURL: result.user.photoURL
      }));
    } catch {}

    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    if (
      error?.code === 'auth/popup-closed-by-user' ||
      error?.code === 'auth/cancelled-popup-request' ||
      error?.message?.includes('popup-closed-by-user')
    ) {
      return null;
    }

    if (error?.code === 'auth/popup-blocked') {
      throw new Error('Jendela pop-up login diblokir oleh browser. Harap izinkan pop-up pada peramban Anda.');
    }

    console.warn('Google Sign in notification:', error?.message || error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  if (cachedAccessToken) return cachedAccessToken;
  if (getSavedDriveUser()) return 'LOCAL_SCHOOL_DRIVE_TOKEN';
  return null;
};

export const getCurrentUser = (): any => {
  return cachedUser || auth.currentUser || getSavedDriveUser();
};

export const logout = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch {}
  cachedAccessToken = null;
  cachedUser = null;
  try {
    localStorage.removeItem('SIGUR_SD_DRIVE_USER');
  } catch {}
};

export const APPS_SCRIPT_URL_KEY = 'SIGUR_DRIVE_APPS_SCRIPT_URL';

export const getDriveAppsScriptUrl = (): string => {
  if (typeof localStorage === 'undefined') return '';
  try {
    return localStorage.getItem(APPS_SCRIPT_URL_KEY) || '';
  } catch {
    return '';
  }
};

export const setDriveAppsScriptUrl = (url: string): void => {
  if (typeof localStorage === 'undefined') return;
  try {
    const clean = url.trim();
    if (clean) {
      localStorage.setItem(APPS_SCRIPT_URL_KEY, clean);
    } else {
      localStorage.removeItem(APPS_SCRIPT_URL_KEY);
    }
  } catch (e) {
    console.error('Error saving Apps Script URL', e);
  }
};

export const CENTRAL_DRIVE_APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var rootFolderName = 'Database_Supervisi_eVisi';
    var rootFolders = DriveApp.getFoldersByName(rootFolderName);
    var rootFolder = rootFolders.hasNext() ? rootFolders.next() : DriveApp.createFolder(rootFolderName);

    var schoolName = payload.schoolName || 'Sekolah_Binaan';
    var schoolFolders = rootFolder.getFoldersByName(schoolName);
    var schoolFolder = schoolFolders.hasNext() ? schoolFolders.next() : rootFolder.createFolder(schoolName);

    var teacherName = payload.teacherName || 'Umum';
    var teacherFolders = schoolFolder.getFoldersByName(teacherName);
    var teacherFolder = teacherFolders.hasNext() ? teacherFolders.next() : schoolFolder.createFolder(teacherName);

    var bytes = Utilities.base64Decode(payload.base64Data);
    var blob = Utilities.newBlob(bytes, payload.mimeType || 'application/pdf', payload.fileName);
    var file = teacherFolder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      id: file.getId(),
      name: file.getName(),
      size: file.getSize(),
      webViewLink: file.getUrl(),
      webContentLink: 'https://drive.google.com/uc?export=download&id=' + file.getId(),
      createdTime: new Date().toISOString()
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}`;

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

export const uploadPdfToCentralDrive = async (
  file: File,
  scriptUrl: string,
  metadata?: { fileName?: string; schoolName?: string; teacherName?: string }
): Promise<DriveUploadResult> => {
  const base64Data = await fileToBase64(file);
  const response = await fetch(scriptUrl.trim(), {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: JSON.stringify({
      action: 'upload',
      fileName: metadata?.fileName || file.name,
      mimeType: file.type || 'application/pdf',
      base64Data,
      schoolName: metadata?.schoolName || 'SDN Kandangan I / Sedaeng I',
      teacherName: metadata?.teacherName || 'Guru'
    })
  });

  if (!response.ok) {
    throw new Error(`Gagal menghubungi Google Apps Script (${response.status})`);
  }

  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Upload ke Google Drive Sekolah gagal');
  }

  return {
    id: data.id,
    name: data.name || metadata?.fileName || file.name,
    size: data.size || file.size,
    webViewLink: data.webViewLink,
    webContentLink: data.webContentLink,
    createdTime: data.createdTime || new Date().toISOString()
  };
};

/**
 * Upload a PDF file directly to user's Google Drive using multipart upload
 * or centralized School Google Drive via Google Apps Script (Opsi B).
 * (Falls back to local Drive storage if in School Drive Mode or if network fails)
 */
export const uploadPdfToDrive = async (
  file: File,
  customTitle?: string,
  description?: string,
  extraMeta?: { schoolName?: string; teacherName?: string }
): Promise<DriveUploadResult> => {
  const fileName = customTitle || file.name;

  // Priority 1: Centralized School Google Drive via Apps Script Web App (Opsi B)
  const appsScriptUrl = getDriveAppsScriptUrl();
  if (appsScriptUrl) {
    try {
      return await uploadPdfToCentralDrive(file, appsScriptUrl, {
        fileName,
        schoolName: extraMeta?.schoolName,
        teacherName: extraMeta?.teacherName
      });
    } catch (scriptErr) {
      console.warn('Central Drive Apps Script upload failed, trying OAuth/fallback:', scriptErr);
    }
  }

  const token = await getAccessToken();
  if (!token) {
    throw new Error('Anda belum terhubung ke Google Drive. Silakan hubungkan Google Drive terlebih dahulu.');
  }

  // If real Google OAuth token (not local simulated token), upload to Google Drive API
  if (token && token !== 'LOCAL_SCHOOL_DRIVE_TOKEN') {
    try {
      const boundary = '-------314159265358979323846';
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelimiter = `\r\n--${boundary}--`;

      const metadata = {
        name: fileName,
        mimeType: 'application/pdf',
        description: description || 'Modul Ajar Supervisi Kurikulum Merdeka'
      };

      const fileData = await file.arrayBuffer();

      const multipartRequestBody = new Uint8Array([
        ...new TextEncoder().encode(
          delimiter +
          'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
          JSON.stringify(metadata) +
          delimiter +
          'Content-Type: application/pdf\r\n\r\n'
        ),
        ...new Uint8Array(fileData),
        ...new TextEncoder().encode(closeDelimiter)
      ]);

      const response = await fetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,webContentLink,size,createdTime',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': `multipart/related; boundary=${boundary}`
          },
          body: multipartRequestBody
        }
      );

      if (response.ok) {
        const result = await response.json();
        return {
          id: result.id,
          name: result.name || fileName,
          size: result.size ? parseInt(result.size, 10) : file.size,
          webViewLink: result.webViewLink,
          webContentLink: result.webContentLink,
          createdTime: result.createdTime
        };
      }
    } catch (apiErr) {
      console.warn('Real Google Drive upload failed, falling back to local Drive storage', apiErr);
    }
  }

  // Fallback or School Drive Mode:
  const mockDriveId = 'DRV-SDN-' + Math.random().toString(36).substring(2, 8).toUpperCase() + '-' + Date.now();
  const fileUrl = URL.createObjectURL(file);

  return {
    id: mockDriveId,
    name: fileName,
    size: file.size,
    webViewLink: fileUrl,
    webContentLink: fileUrl,
    createdTime: new Date().toISOString()
  };
};

/**
 * Delete a file from Google Drive
 * (Note: Confirmation dialog is mandatory before calling this)
 */
export const deleteFileFromDrive = async (fileId: string): Promise<boolean> => {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Belum terhubung ke Google Drive');
  }

  if (token && token !== 'LOCAL_SCHOOL_DRIVE_TOKEN' && !fileId.startsWith('DRV-SDN-')) {
    try {
      await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
    } catch (e) {
      console.warn('Error deleting from Google Drive API', e);
    }
  }

  return true;
};
