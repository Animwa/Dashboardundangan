import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  MessageCircle,
  RotateCcw,
} from 'lucide-react';
import type { Guest, GuestStatus, Project, SendLog } from '../types/ims';
import {
  buildPersonalUrl,
  buildWaMeUrl,
  copyToClipboard,
  formatDateTime,
  formatShortDate,
  generateGuestToken,
  generateId,
  LOG_ACTION_LABELS,
  normalizePhone,
  renderWhatsAppMessage,
} from '../utils/imsHelpers';
import { GuestStatusText, Modal } from './ui/Primitives';

export function GuestFormModal({
  project,
  guest,
  onClose,
  onSave,
}: {
  project: Project;
  guest: Guest | null;
  onClose: () => void;
  onSave: (guest: Guest, isNew: boolean) => Promise<void>;
}) {
  const isNew = !guest;
  const [name, setName] = useState(guest?.name || '');
  const [phone, setPhone] = useState(guest?.phone || '');
  const [groupLabel, setGroupLabel] = useState(guest?.group_label || 'Umum');
  const [token, setToken] = useState(guest?.token || generateGuestToken(10));
  const [adminNote, setAdminNote] = useState(guest?.admin_note || '');
  const [saving, setSaving] = useState(false);

  const previewUrl = buildPersonalUrl(
    project.base_url,
    project.url_param,
    project.url_mode,
    name || 'Nama Tamu',
    token
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const record: Guest = {
        guest_id: guest?.guest_id || generateId('gst'),
        project_id: project.project_id,
        name: name.trim(),
        phone: phone.trim(),
        phone_normalized: normalizePhone(phone),
        group_label: groupLabel.trim() || 'Umum',
        token: token.trim() || generateGuestToken(10),
        personal_url: buildPersonalUrl(
          project.base_url,
          project.url_param,
          project.url_mode,
          name.trim(),
          token.trim() || generateGuestToken(10)
        ),
        status: guest?.status || 'PENDING',
        admin_note: adminNote.trim(),
        wa_open_count: guest?.wa_open_count || 0,
        last_wa_opened_at: guest?.last_wa_opened_at || '',
        sent_confirmed_at: guest?.sent_confirmed_at || '',
        created_at: guest?.created_at || now,
        updated_at: now,
      };
      await onSave(record, isNew);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? 'Tambah Tamu Baru' : 'Edit Data Tamu'}
      subtitle={project.project_name}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-[#0F172A]">Nama Tamu *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Bpk. H. Gunawan & Keluarga"
            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">No. WhatsApp</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0812..."
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
            />
            {phone && (
              <p className="text-[11px] font-mono text-slate-500">
                Normal: {normalizePhone(phone) || '-'}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">Grup / Kategori</label>
            <input
              type="text"
              value={groupLabel}
              onChange={(e) => setGroupLabel(e.target.value)}
              placeholder="VIP, Keluarga, Sahabat"
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-[#0F172A]">Token Unik</label>
            <button
              type="button"
              onClick={() => setToken(generateGuestToken(10))}
              className="text-[11px] font-semibold text-[#9E7A34] hover:underline cursor-pointer"
            >
              Buat Ulang Token
            </button>
          </div>
          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value.replace(/\s+/g, ''))}
            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
          />
        </div>

        {previewUrl && (
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <p className="text-[11px] font-semibold text-slate-500">Pratinjau URL Personal</p>
            <p className="text-xs font-mono text-[#0F172A] break-all">{previewUrl}</p>
          </div>
        )}

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-[#0F172A]">Catatan Admin</label>
          <textarea
            rows={2}
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            placeholder="Catatan pengiriman atau prioritas tamu..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] px-5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : isNew ? 'Tambah Tamu' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function GuestDetailModal({
  project,
  guest,
  logs,
  onClose,
  onUpdateStatus,
  onUpdateNote,
  onNotify,
}: {
  project: Project;
  guest: Guest;
  logs: SendLog[];
  onClose: () => void;
  onUpdateStatus: (
    guestId: string,
    status: GuestStatus,
    channel: 'WHATSAPP' | 'MANUAL' | 'SYSTEM',
    note?: string
  ) => Promise<void>;
  onUpdateNote: (guest: Guest, note: string) => Promise<void>;
  onNotify: (msg: string, tone?: 'success' | 'error' | 'default') => void;
}) {
  const [note, setNote] = useState(guest.admin_note || '');
  const [savingNote, setSavingNote] = useState(false);

  const personalUrl = buildPersonalUrl(
    project.base_url,
    project.url_param,
    project.url_mode,
    guest.name,
    guest.token
  );
  const waMessage = renderWhatsAppMessage(project.wa_template, {
    nama_tamu: guest.name,
    nama_proyek: project.project_name,
    nama_klien: project.client_name,
    jenis_acara: project.event_type,
    tanggal_acara: formatShortDate(project.event_date),
    link_undangan: personalUrl,
    token: guest.token,
    grup: guest.group_label,
  });
  const waUrl = buildWaMeUrl(guest.phone, waMessage);

  const guestLogs = logs.filter((l) => l.guest_id === guest.guest_id);

  const handleOpenWa = async () => {
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    await onUpdateStatus(
      guest.guest_id,
      'WA_OPENED',
      'WHATSAPP',
      'WhatsApp dibuka oleh admin (belum dianggap terkirim sampai dikonfirmasi).'
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={guest.name}
      subtitle={`${guest.group_label || 'Umum'} · ${guest.phone_normalized || guest.phone || 'Tanpa nomor'}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Status strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="space-y-1">
            <p className="text-[11px] font-medium text-slate-500">Status Pengiriman</p>
            <GuestStatusText status={guest.status} />
          </div>
          <div className="flex items-center gap-5 text-xs text-slate-600 tabular-nums">
            <div>
              <p className="text-[11px] text-slate-500">WA Dibuka</p>
              <p className="font-mono font-semibold text-[#0F172A]">{guest.wa_open_count}x</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Token</p>
              <p className="font-mono font-semibold text-[#0F172A]">{guest.token}</p>
            </div>
          </div>
        </div>

        {/* Personal Link */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#0F172A]">URL Undangan Personal</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyToClipboard(personalUrl);
                  onNotify(
                    ok ? 'Link personal disalin.' : 'Gagal menyalin link.',
                    ok ? 'success' : 'error'
                  );
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E7A34] hover:underline cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Salin Link
              </button>
              {personalUrl && (
                <a
                  href={personalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Buka
                </a>
              )}
            </div>
          </div>
          <p className="p-3 rounded-lg border border-slate-200 bg-white font-mono text-xs text-[#0F172A] break-all">
            {personalUrl || 'Isi URL base pada tab Template URL terlebih dahulu.'}
          </p>
        </div>

        {/* WA Message Preview */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#0F172A]">Pratinjau Pesan WhatsApp</p>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyToClipboard(waMessage);
                onNotify(
                  ok ? 'Pesan WhatsApp disalin.' : 'Gagal menyalin pesan.',
                  ok ? 'success' : 'error'
                );
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E7A34] hover:underline cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              Salin Pesan
            </button>
          </div>
          <pre className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-sans text-slate-700 whitespace-pre-wrap leading-relaxed max-h-[160px] overflow-y-auto">
            {waMessage}
          </pre>
        </div>

        {/* Action buttons */}
        <div className="space-y-2">
          <p className="text-[11px] text-slate-500">
            Catatan: membuka WhatsApp hanya mencatat status <strong>WA Dibuka</strong>, bukan bukti
            terkirim. Klik <strong>Tandai Terkonfirmasi</strong> setelah pesan benar-benar terkirim.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleOpenWa}
              className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#E4C680]" />
              Buka WhatsApp
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateStatus(
                  guest.guest_id,
                  'SENT_CONFIRMED',
                  'MANUAL',
                  'Dikonfirmasi terkirim secara manual oleh admin.'
                )
              }
              className="min-h-[44px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Tandai Terkonfirmasi
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateStatus(
                  guest.guest_id,
                  'FAILED',
                  'MANUAL',
                  'Pengiriman ditandai gagal oleh admin.'
                )
              }
              className="min-h-[40px] px-4 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              Tandai Gagal
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateStatus(
                  guest.guest_id,
                  'PENDING',
                  'MANUAL',
                  'Status dikembalikan menjadi Belum Dikirim.'
                )
              }
              className="min-h-[40px] px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Belum Dikirim
            </button>
          </div>
        </div>

        {/* Admin Note */}
        <div className="space-y-2 pt-3 border-t border-slate-200">
          <label className="block text-xs font-semibold text-[#0F172A]">Catatan Admin</label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tambahkan catatan untuk tamu ini..."
              className="flex-1 min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="button"
              disabled={savingNote}
              onClick={async () => {
                setSavingNote(true);
                try {
                  await onUpdateNote(guest, note.trim());
                } finally {
                  setSavingNote(false);
                }
              }}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {savingNote ? 'Menyimpan...' : 'Simpan Catatan'}
            </button>
          </div>
        </div>

        {/* Guest Activity History */}
        <div className="space-y-2 pt-3 border-t border-slate-200">
          <p className="text-xs font-semibold text-[#0F172A]">Riwayat Aktivitas Tamu</p>
          {guestLogs.length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada riwayat aktivitas untuk tamu ini.</p>
          ) : (
            <div className="space-y-2 max-h-[150px] overflow-y-auto">
              {guestLogs.map((l) => (
                <div
                  key={l.log_id}
                  className="flex items-start justify-between gap-3 text-xs py-1.5 border-b border-slate-100 last:border-0"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">
                      {LOG_ACTION_LABELS[l.action] || l.action}
                    </p>
                    {l.note && <p className="text-slate-500">{l.note}</p>}
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
                    {formatDateTime(l.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

export function BatchWhatsAppModal({
  project,
  guests,
  onClose,
  onUpdateStatus,
  onNotify,
}: {
  project: Project;
  guests: Guest[];
  onClose: () => void;
  onUpdateStatus: (
    guestId: string,
    status: GuestStatus,
    channel: 'WHATSAPP' | 'MANUAL' | 'SYSTEM',
    note?: string
  ) => Promise<void>;
  onNotify: (msg: string, tone?: 'success' | 'error' | 'default') => void;
}) {
  const [idx, setIdx] = useState(0);
  const current = guests[idx];

  if (!current) return null;

  const personalUrl = buildPersonalUrl(
    project.base_url,
    project.url_param,
    project.url_mode,
    current.name,
    current.token
  );
  const msg = renderWhatsAppMessage(project.wa_template, {
    nama_tamu: current.name,
    nama_proyek: project.project_name,
    nama_klien: project.client_name,
    jenis_acara: project.event_type,
    tanggal_acara: formatShortDate(project.event_date),
    link_undangan: personalUrl,
    token: current.token,
    grup: current.group_label,
  });
  const waUrl = buildWaMeUrl(current.phone, msg);

  const progress = Math.round(((idx + 1) / guests.length) * 100);

  return (
    <Modal
      open
      onClose={onClose}
      title="Kirim WhatsApp Bertahap"
      subtitle={`Tamu ${idx + 1} dari ${guests.length} · Membuka WhatsApp tidak dianggap bukti terkirim`}
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div className="h-full bg-[#C5A059] transition-all" style={{ width: `${progress}%` }} />
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">{current.name}</p>
            <p className="text-xs font-mono text-slate-500 mt-0.5">
              {current.phone_normalized || current.phone || 'Nomor belum diisi'}
            </p>
          </div>
          <GuestStatusText status={current.status} />
        </div>

        <pre className="p-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 whitespace-pre-wrap leading-relaxed max-h-[180px] overflow-y-auto">
          {msg}
        </pre>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={async () => {
              window.open(waUrl, '_blank', 'noopener,noreferrer');
              await onUpdateStatus(
                current.guest_id,
                'WA_OPENED',
                'WHATSAPP',
                'Dibuka dari antrean kirim bertahap.'
              );
            }}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-[#E4C680]" />
            Buka WhatsApp
          </button>
          <button
            type="button"
            onClick={async () => {
              await onUpdateStatus(
                current.guest_id,
                'SENT_CONFIRMED',
                'MANUAL',
                'Dikonfirmasi terkirim dari kirim bertahap.'
              );
              if (idx < guests.length - 1) setIdx(idx + 1);
            }}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Konfirmasi &amp; Lanjut
          </button>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-200">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx(idx - 1)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Sebelumnya
          </button>
          <button
            type="button"
            onClick={async () => {
              const ok = await copyToClipboard(msg);
              onNotify(ok ? 'Pesan disalin.' : 'Gagal menyalin.', ok ? 'success' : 'error');
            }}
            className="text-xs font-semibold text-[#9E7A34] hover:underline cursor-pointer"
          >
            Salin Pesan
          </button>
          <button
            type="button"
            disabled={idx >= guests.length - 1}
            onClick={() => setIdx(idx + 1)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
          >
            Berikutnya
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Modal>
  );
}
