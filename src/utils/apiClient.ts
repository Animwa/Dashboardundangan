import type {
  AppSettings,
  BootstrapData,
  Guest,
  GuestStatus,
  MessageTemplate,
  Project,
  SendLog,
} from '../types/ims';

const ENV_API_URL = String(import.meta.env.VITE_GAS_API_URL || '').trim();
const API_URL_STORAGE_KEY = 'ims_api_url';

export interface ApiEnvelope<T = unknown> {
  ok: boolean;
  code: string;
  message: string;
  data?: T;
}

export function getConfiguredEnvApiUrl(): string {
  return ENV_API_URL;
}

export function getSavedApiUrl(): string {
  if (typeof window !== 'undefined') {
    try {
      const saved = String(window.localStorage.getItem(API_URL_STORAGE_KEY) || '').trim();
      if (saved && isValidEndpointUrl(saved)) {
        return saved;
      }
    } catch {
      // Ignore storage access errors in restricted browsers
    }
  }
  return ENV_API_URL;
}

export function saveApiUrl(url: string): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = String(url || '').trim();
    if (!clean) {
      window.localStorage.removeItem(API_URL_STORAGE_KEY);
      return;
    }
    if (isValidEndpointUrl(clean)) {
      window.localStorage.setItem(API_URL_STORAGE_KEY, clean);
    }
  } catch {
    // Ignore storage access errors in restricted browsers
  }
}

export function isValidEndpointUrl(raw: string): boolean {
  const value = String(raw || '').trim();
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

async function apiPost<T>(
  apiUrl: string,
  payload: Record<string, unknown>,
  sessionToken?: string
): Promise<ApiEnvelope<T>> {
  if (!isValidEndpointUrl(apiUrl)) {
    return {
      ok: false,
      code: 'INVALID_URL',
      message: 'URL API harus menggunakan https:// yang valid.',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(apiUrl, {
      method: 'POST',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        // text/plain keeps Apps Script requests CORS-simple (no preflight OPTIONS)
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        ...payload,
        ...(sessionToken ? { sessionToken } : {}),
      }),
      cache: 'no-store',
    });

    const text = await res.text();
    let parsed: ApiEnvelope<T>;
    try {
      parsed = JSON.parse(text) as ApiEnvelope<T>;
    } catch {
      return {
        ok: false,
        code: 'INVALID_RESPONSE',
        message: 'Respons server bukan JSON valid. Pastikan deploy Apps Script akses "Anyone".',
      };
    }
    return parsed;
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      code: isAbort ? 'TIMEOUT' : 'NETWORK_ERROR',
      message: isAbort
        ? 'Server Apps Script terlalu lama merespons. Coba lagi atau periksa URL Web App.'
        : 'Gagal terhubung ke server Apps Script. Periksa koneksi internet dan URL Web App.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export const imsApi = {
  checkSetupStatus: (apiUrl: string) =>
    apiPost<{ initialized: boolean; businessName?: string }>(apiUrl, {
      action: 'setupStatus',
    }),

  setupFirstAdmin: (apiUrl: string, adminName: string, pin: string) =>
    apiPost<{ sessionToken: string; adminName: string; expiresAt: string }>(apiUrl, {
      action: 'setupFirstAdmin',
      adminName,
      pin,
    }),

  login: (apiUrl: string, pin: string) =>
    apiPost<{ sessionToken: string; adminName: string; expiresAt: string }>(apiUrl, {
      action: 'login',
      pin,
    }),

  logout: (apiUrl: string, sessionToken: string) =>
    apiPost(apiUrl, { action: 'logout' }, sessionToken),

  bootstrap: (apiUrl: string, sessionToken: string) =>
    apiPost<BootstrapData>(apiUrl, { action: 'bootstrap' }, sessionToken),

  saveProject: (apiUrl: string, sessionToken: string, project: Project, isNew: boolean) =>
    apiPost<{ project: Project; log: SendLog }>(
      apiUrl,
      { action: isNew ? 'createProject' : 'updateProject', project },
      sessionToken
    ),

  deleteProject: (apiUrl: string, sessionToken: string, project_id: string) =>
    apiPost(apiUrl, { action: 'deleteProject', project_id }, sessionToken),

  duplicateProject: (apiUrl: string, sessionToken: string, project_id: string) =>
    apiPost<{ project: Project; log: SendLog }>(
      apiUrl,
      { action: 'duplicateProject', project_id },
      sessionToken
    ),

  saveGuest: (apiUrl: string, sessionToken: string, guest: Guest, isNew: boolean) =>
    apiPost<{ guest: Guest; log: SendLog }>(
      apiUrl,
      { action: isNew ? 'createGuest' : 'updateGuest', guest },
      sessionToken
    ),

  bulkCreateGuests: (
    apiUrl: string,
    sessionToken: string,
    project_id: string,
    guests: Guest[]
  ) =>
    apiPost<{ created: number; log: SendLog }>(
      apiUrl,
      { action: 'bulkCreateGuests', project_id, guests },
      sessionToken
    ),

  deleteGuest: (apiUrl: string, sessionToken: string, guest_id: string) =>
    apiPost(apiUrl, { action: 'deleteGuest', guest_id }, sessionToken),

  syncGuestsFromSheet: (apiUrl: string, sessionToken: string, project_id: string) =>
    apiPost<{
      imported: number;
      skipped: number;
      totalInSheet: number;
      guests: Guest[];
      log?: SendLog;
    }>(apiUrl, { action: 'syncFromTargetSheet', project_id }, sessionToken),

  updateGuestStatus: (
    apiUrl: string,
    sessionToken: string,
    payload: {
      guest_id: string;
      status: GuestStatus;
      channel: 'WHATSAPP' | 'MANUAL' | 'SYSTEM';
      note?: string;
    }
  ) =>
    apiPost<{ guest: Guest; log: SendLog }>(
      apiUrl,
      { action: 'updateGuestStatus', ...payload },
      sessionToken
    ),

  bulkUpdateGuestStatus: (
    apiUrl: string,
    sessionToken: string,
    payload: {
      guest_ids: string[];
      status: GuestStatus;
      note?: string;
    }
  ) =>
    apiPost<{ updated: number; logs: SendLog[] }>(
      apiUrl,
      { action: 'bulkUpdateGuestStatus', ...payload },
      sessionToken
    ),

  saveTemplate: (apiUrl: string, sessionToken: string, template: MessageTemplate) =>
    apiPost<{ template: MessageTemplate }>(
      apiUrl,
      { action: 'saveTemplate', template },
      sessionToken
    ),

  deleteTemplate: (apiUrl: string, sessionToken: string, template_id: string) =>
    apiPost(apiUrl, { action: 'deleteTemplate', template_id }, sessionToken),

  saveSettings: (apiUrl: string, sessionToken: string, settings: AppSettings) =>
    apiPost<{ settings: AppSettings; log: SendLog }>(
      apiUrl,
      { action: 'saveSettings', settings },
      sessionToken
    ),

  changePin: (apiUrl: string, sessionToken: string, currentPin: string, newPin: string) =>
    apiPost(apiUrl, { action: 'changePin', currentPin, newPin }, sessionToken),
};
