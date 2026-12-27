import type {
  GlobalStats,
  Guest,
  GuestStatus,
  Project,
  ProjectStats,
  UrlMode,
} from '../types/ims';

export const STATUS_LABELS: Record<GuestStatus, string> = {
  PENDING: 'Belum Dikirim',
  WA_OPENED: 'WA Dibuka',
  SENT_CONFIRMED: 'Terkonfirmasi',
  FAILED: 'Gagal',
};

export const PROJECT_STATUS_LABELS: Record<Project['status'], string> = {
  DRAFT: 'Draf',
  ACTIVE: 'Aktif',
  COMPLETED: 'Selesai',
  ARCHIVED: 'Arsip',
};

export const LOG_ACTION_LABELS: Record<string, string> = {
  WA_OPENED: 'WhatsApp Dibuka',
  SENT_CONFIRMED: 'Terkirim Dikonfirmasi',
  MARKED_FAILED: 'Ditandai Gagal',
  RESET_PENDING: 'Dikembalikan Belum Dikirim',
  GUEST_CREATED: 'Tamu Ditambahkan',
  GUEST_UPDATED: 'Tamu Diperbarui',
  GUEST_IMPORTED: 'Impor Daftar Tamu',
  PROJECT_CREATED: 'Proyek Dibuat',
  PROJECT_UPDATED: 'Proyek Diperbarui',
  PROJECT_DUPLICATED: 'Proyek Diduplikasi',
  SETTINGS_UPDATED: 'Pengaturan Diperbarui',
};

export function generateId(prefix: string): string {
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${Date.now().toString(36)}_${hex}`;
}

export function generateGuestToken(length = 10): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export function normalizePhone(raw: string): string {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function isSafeHttpUrl(raw: string): boolean {
  const value = String(raw || '').trim();
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractSpreadsheetId(raw: string): string {
  const value = String(raw || '').trim();
  if (!value) return '';
  const match = value.match(/\/spreadsheets\/d\/([A-Za-z0-9_-]{20,80})/);
  if (match) return match[1];
  if (/^[A-Za-z0-9_-]{20,80}$/.test(value)) return value;
  return '';
}

export function isValidSpreadsheetRef(raw: string): boolean {
  const value = String(raw || '').trim();
  if (!value) return true; // optional field
  return Boolean(extractSpreadsheetId(value));
}

export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Matches the legacy Google Sheets DaftarTamu formula used by the user's earlier wedding sites:
 * - 2+ words: lowercase(no spaces) + "#" + length(trimmed single-spaced text)
 * - 1 word: 2-character chunks + 1-based chunk index
 */
export function generateLegacySheetToken(guestName: string): string {
  const trimmed = String(guestName || '').trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  if (lower.includes(' ')) {
    return `${lower.replace(/ /g, '')}#${trimmed.length}`;
  }
  const chunks: string[] = [];
  const count = Math.ceil(lower.length / 2);
  for (let i = 0; i < count; i++) {
    chunks.push(`${lower.slice(i * 2, i * 2 + 2)}${i + 1}`);
  }
  return chunks.join('');
}

/**
 * Generates a personal invitation URL with strict URL encoding and protocol check.
 * Supports:
 * - PARAM: https://example.com/?to=Nama%20Tamu
 * - TOKEN: https://example.com/?token=Ab3k9Zp2Qx
 * - HYBRID: https://example.com/?to=Nama%20Tamu&token=Ab3k9Zp2Qx
 * - LEGACY_SHEET: https://example.com/?token=<encoded legacy # token>
 */
export function buildPersonalUrl(
  baseUrl: string,
  urlParam: string,
  urlMode: UrlMode,
  guestName: string,
  token: string
): string {
  const cleanBase = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!cleanBase || !isSafeHttpUrl(cleanBase)) return '';

  const paramName = String(urlParam || 'to')
    .trim()
    .replace(/^[?&]+/, '')
    .replace(/=+$/, '') || 'to';

  const safeToken = String(token || '').trim() || generateGuestToken(10);
  const safeName = String(guestName || '').trim();

  const sep = cleanBase.includes('?') ? '&' : '?';

  if (urlMode === 'LEGACY_SHEET') {
    const legacyToken = generateLegacySheetToken(safeName) || safeToken;
    const key = paramName === 'to' ? 'token' : paramName;
    return `${cleanBase}${sep}${encodeURIComponent(key)}=${encodeURIComponent(legacyToken)}`;
  }

  if (urlMode === 'TOKEN') {
    const key = paramName === 'to' ? 'token' : paramName;
    return `${cleanBase}${sep}${encodeURIComponent(key)}=${encodeURIComponent(safeToken)}`;
  }

  if (urlMode === 'HYBRID') {
    return `${cleanBase}${sep}${encodeURIComponent(paramName)}=${encodeURIComponent(safeName)}&token=${encodeURIComponent(safeToken)}`;
  }

  return `${cleanBase}${sep}${encodeURIComponent(paramName)}=${encodeURIComponent(safeName)}`;
}

export function renderWhatsAppMessage(
  template: string,
  vars: {
    nama_tamu: string;
    nama_proyek: string;
    nama_klien: string;
    jenis_acara: string;
    tanggal_acara: string;
    link_undangan: string;
    token?: string;
    grup?: string;
  }
): string {
  const fallback =
    template ||
    `Assalamu'alaikum Warahmatullahi Wabarakatuh\n\nYth. {nama_tamu},\n\nDengan hormat kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri {jenis_acara} {nama_proyek}.\n\nTautan undangan:\n{link_undangan}\n\nTerima kasih atas perhatian dan doa restunya.`;

  return fallback
    .replace(/\{nama_tamu\}/gi, vars.nama_tamu || 'Tamu Undangan')
    .replace(/\{nama_proyek\}/gi, vars.nama_proyek || '')
    .replace(/\{nama_klien\}/gi, vars.nama_klien || '')
    .replace(/\{jenis_acara\}/gi, vars.jenis_acara || '')
    .replace(/\{tanggal_acara\}/gi, vars.tanggal_acara || '')
    .replace(/\{link_undangan\}/gi, vars.link_undangan || '')
    .replace(/\{token\}/gi, vars.token || '')
    .replace(/\{grup\}/gi, vars.grup || '');
}

export function buildWaMeUrl(phone: string, message: string): string {
  const normalized = normalizePhone(phone);
  const encodedMsg = encodeURIComponent(message || '');
  if (!normalized) return `https://wa.me/?text=${encodedMsg}`;
  return `https://wa.me/${normalized}?text=${encodedMsg}`;
}

/**
 * Exact business rule:
 * - Each unique guest_id counted once.
 * - unsent = total - SENT_CONFIRMED
 * - progress = (SENT_CONFIRMED / total) * 100
 */
export function computeProjectStats(guests: Guest[], projectId: string): ProjectStats {
  const seen = new Set<string>();
  let total = 0;
  let confirmed = 0;
  let waOpened = 0;
  let pending = 0;
  let failed = 0;

  for (const g of guests) {
    if (g.project_id !== projectId) continue;
    if (seen.has(g.guest_id)) continue;
    seen.add(g.guest_id);
    total += 1;
    if (g.status === 'SENT_CONFIRMED') confirmed += 1;
    else if (g.status === 'WA_OPENED') waOpened += 1;
    else if (g.status === 'FAILED') failed += 1;
    else pending += 1;
  }

  const unsent = Math.max(0, total - confirmed);
  const progress = total > 0 ? Math.round((confirmed / total) * 1000) / 10 : 0;

  return { total, confirmed, unsent, waOpened, pending, failed, progress };
}

export function computeGlobalStats(projects: Project[], guests: Guest[]): GlobalStats {
  const seenGuests = new Set<string>();
  const customers = new Set<string>();

  for (const p of projects) {
    const c = p.client_name.trim().toLowerCase();
    if (c) customers.add(c);
  }

  let totalConfirmed = 0;
  let totalWaOpened = 0;
  let totalPending = 0;
  let totalFailed = 0;

  for (const g of guests) {
    if (seenGuests.has(g.guest_id)) continue;
    seenGuests.add(g.guest_id);
    if (g.status === 'SENT_CONFIRMED') totalConfirmed += 1;
    else if (g.status === 'WA_OPENED') totalWaOpened += 1;
    else if (g.status === 'FAILED') totalFailed += 1;
    else totalPending += 1;
  }

  const totalGuests = seenGuests.size;
  const totalUnsent = Math.max(0, totalGuests - totalConfirmed);
  const progress = totalGuests > 0 ? Math.round((totalConfirmed / totalGuests) * 1000) / 10 : 0;

  return {
    totalProjects: projects.length,
    totalCustomers: customers.size,
    totalGuests,
    totalConfirmed,
    totalUnsent,
    totalWaOpened,
    totalPending,
    totalFailed,
    progress,
  };
}

export function formatShortDate(isoOrDate: string): string {
  if (!isoOrDate) return '-';
  const d = new Date(isoOrDate.length === 10 ? `${isoOrDate}T00:00:00` : isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export async function exportGuestsToFile(
  project: Project,
  guests: Guest[],
  format: 'xlsx' | 'csv'
): Promise<void> {
  const XLSX = await import('xlsx');
  const rows = guests.map((g) => ({
    'Guest ID': sanitizeCsvCell(g.guest_id),
    'Nama Tamu': sanitizeCsvCell(g.name),
    'No WhatsApp': sanitizeCsvCell(g.phone),
    'WA Normal': sanitizeCsvCell(g.phone_normalized || normalizePhone(g.phone)),
    Grup: sanitizeCsvCell(g.group_label),
    Status: sanitizeCsvCell(STATUS_LABELS[g.status] || g.status),
    'Kode Status': g.status,
    Token: sanitizeCsvCell(g.token),
    'URL Personal': sanitizeCsvCell(
      g.personal_url ||
        buildPersonalUrl(project.base_url, project.url_param, project.url_mode, g.name, g.token)
    ),
    'WA Dibuka (Kali)': g.wa_open_count,
    'Catatan Admin': sanitizeCsvCell(g.admin_note),
    'Terkonfirmasi Pada': g.sent_confirmed_at ? formatDateTime(g.sent_confirmed_at) : '',
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Tamu');
  const safeName = project.project_name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'undangan';

  if (format === 'csv') {
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tamu-${safeName}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  } else {
    XLSX.writeFile(wb, `tamu-${safeName}.xlsx`);
  }
}

export interface ImportedGuestRow {
  name: string;
  phone: string;
  group_label: string;
  admin_note: string;
}

export async function parseGuestsFromFile(file: File): Promise<ImportedGuestRow[]> {
  const maxBytes = 5 * 1024 * 1024; // 5 MB safety limit
  if (file.size > maxBytes) {
    throw new Error('Ukuran file maksimal 5 MB.');
  }

  const XLSX = await import('xlsx');
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const firstSheet = wb.SheetNames[0];
  if (!firstSheet) {
    throw new Error('File tidak memiliki sheet yang dapat dibaca.');
  }
  const sheet = wb.Sheets[firstSheet];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });

  const results: ImportedGuestRow[] = [];
  for (const row of rawRows) {
    const normalized: Record<string, string> = {};
    for (const [k, v] of Object.entries(row)) {
      normalized[k.trim().toLowerCase()] = String(v ?? '').trim();
    }

    const name =
      normalized['nama'] ||
      normalized['nama tamu'] ||
      normalized['name'] ||
      normalized['tamu'] ||
      normalized['guest'] ||
      '';

    if (!name || name.length < 1) continue;

    const phone =
      normalized['no wa'] ||
      normalized['no whatsapp'] ||
      normalized['whatsapp'] ||
      normalized['telepon'] ||
      normalized['hp'] ||
      normalized['no hp'] ||
      normalized['phone'] ||
      '';

    const group_label =
      normalized['grup'] ||
      normalized['kategori'] ||
      normalized['label'] ||
      normalized['group'] ||
      'Umum';

    const admin_note =
      normalized['catatan'] || normalized['catatan admin'] || normalized['note'] || '';

    results.push({
      name: name.replace(/^['`]/, '').slice(0, 120),
      phone: phone.replace(/^['`]/, '').slice(0, 32),
      group_label: group_label.replace(/^['`]/, '').slice(0, 60) || 'Umum',
      admin_note: admin_note.replace(/^['`]/, '').slice(0, 300),
    });
  }

  if (results.length === 0) {
    throw new Error(
      'Tidak ditemukan baris tamu valid. Pastikan ada kolom bernama "Nama" atau "Nama Tamu".'
    );
  }

  return results;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
