import { useState } from 'react';
import { ArrowRight, Copy, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import type { Guest, Project, ProjectStatus, UrlMode } from '../types/ims';
import {
  computeProjectStats,
  formatShortDate,
  isSafeHttpUrl,
  isValidSpreadsheetRef,
  PROJECT_STATUS_LABELS,
} from '../utils/imsHelpers';
import { ConfirmDialog, EmptyState, Modal, ProjectStatusText } from './ui/Primitives';

interface ProjectsViewProps {
  projects: Project[];
  guests: Guest[];
  defaultWaTemplate: string;
  onOpenProject: (projectId: string) => void;
  onSaveProject: (project: Project, isNew: boolean) => Promise<void>;
  onDeleteProject: (projectId: string) => Promise<void>;
  onDuplicateProject: (projectId: string) => Promise<void>;
}

const STATUS_FILTERS: Array<{ value: 'ALL' | ProjectStatus; label: string }> = [
  { value: 'ALL', label: 'Semua' },
  { value: 'ACTIVE', label: 'Aktif' },
  { value: 'DRAFT', label: 'Draf' },
  { value: 'COMPLETED', label: 'Selesai' },
  { value: 'ARCHIVED', label: 'Arsip' },
];

export default function ProjectsView({
  projects,
  guests,
  defaultWaTemplate,
  onOpenProject,
  onSaveProject,
  onDeleteProject,
  onDuplicateProject,
}: ProjectsViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProjectStatus>('ALL');
  const [editing, setEditing] = useState<{ project: Project | null; isNew: boolean } | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [busy, setBusy] = useState(false);

  const filtered = projects.filter((p) => {
    if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.project_name.toLowerCase().includes(q) ||
      p.client_name.toLowerCase().includes(q) ||
      p.event_type.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 animate-ims-in">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama proyek, pelanggan, atau jenis acara..."
            className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm text-[#0F172A] placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatusFilter(f.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === f.value
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setEditing({ project: null, isNew: true })}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Proyek
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={projects.length === 0 ? 'Belum ada proyek undangan' : 'Proyek tidak ditemukan'}
          description={
            projects.length === 0
              ? 'Tambahkan proyek undangan digital pertama Anda untuk mulai mengelola tamu dan pengiriman WhatsApp.'
              : 'Coba ubah kata kunci pencarian atau pilih filter status lain.'
          }
          actionLabel={projects.length === 0 ? 'Tambah Proyek' : undefined}
          onAction={
            projects.length === 0 ? () => setEditing({ project: null, isNew: true }) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const st = computeProjectStats(guests, p.project_id);
            return (
              <article
                key={p.project_id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-[#C5A059]/70 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-500">
                        {p.event_type} · {formatShortDate(p.event_date)}
                      </p>
                      <h3 className="text-base font-semibold text-[#0F172A] mt-0.5 truncate">
                        {p.project_name}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5 truncate">
                        {p.client_name || 'Pelanggan belum diisi'}
                      </p>
                    </div>
                    <ProjectStatusText status={p.status} />
                  </div>

                  {/* Stats line */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 tabular-nums">
                    <div>
                      <p className="text-[11px] text-slate-500">Total</p>
                      <p className="font-mono text-base font-semibold text-[#0F172A]">{st.total}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Terkirim</p>
                      <p className="font-mono text-base font-semibold text-emerald-700">
                        {st.confirmed}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Belum</p>
                      <p className="font-mono text-base font-semibold text-[#9E7A34]">
                        {st.unsent}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-slate-500">Progres Pengiriman</span>
                      <span className="font-mono font-semibold text-[#0F172A]">{st.progress}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0F172A] transition-all duration-300"
                        style={{ width: `${Math.min(100, st.progress)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing({ project: p, isNew: false })}
                      title="Edit proyek"
                      aria-label={`Edit ${p.project_name}`}
                      className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateProject(p.project_id)}
                      title="Duplikasi proyek"
                      aria-label={`Duplikasi ${p.project_name}`}
                      className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(p)}
                      title="Hapus proyek"
                      aria-label={`Hapus ${p.project_name}`}
                      className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProject(p.project_id)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Detail</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editing && (
        <ProjectFormModal
          project={editing.project}
          isNew={editing.isNew}
          defaultWaTemplate={defaultWaTemplate}
          onClose={() => setEditing(null)}
          onSubmit={async (proj) => {
            await onSaveProject(proj, editing.isNew);
            setEditing(null);
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        loading={busy}
        title="Hapus Proyek?"
        description={`Proyek "${deleting?.project_name || ''}" beserta seluruh daftar tamunya akan dihapus permanen.`}
        confirmLabel="Ya, Hapus Proyek"
        onConfirm={async () => {
          if (!deleting) return;
          setBusy(true);
          try {
            await onDeleteProject(deleting.project_id);
            setDeleting(null);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}

export function ProjectFormModal({
  project,
  isNew,
  defaultWaTemplate,
  onClose,
  onSubmit,
}: {
  project: Project | null;
  isNew: boolean;
  defaultWaTemplate: string;
  onClose: () => void;
  onSubmit: (project: Project) => Promise<void>;
}) {
  const [name, setName] = useState(project?.project_name || '');
  const [clientName, setClientName] = useState(project?.client_name || '');
  const [clientPhone, setClientPhone] = useState(project?.client_phone || '');
  const [eventType, setEventType] = useState(project?.event_type || 'Pernikahan');
  const [eventDate, setEventDate] = useState(project?.event_date || '');
  const [status, setStatus] = useState<ProjectStatus>(project?.status || 'ACTIVE');
  const [baseUrl, setBaseUrl] = useState(project?.base_url || '');
  const [urlParam, setUrlParam] = useState(project?.url_param || 'to');
  const [urlMode, setUrlMode] = useState<UrlMode>(project?.url_mode || 'HYBRID');
  const [targetSheetUrl, setTargetSheetUrl] = useState(project?.target_sheet_url || '');
  const [targetSheetTab, setTargetSheetTab] = useState(project?.target_sheet_tab || 'DaftarTamu');
  const [waTemplate, setWaTemplate] = useState(project?.wa_template || defaultWaTemplate);
  const [notes, setNotes] = useState(project?.notes || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Nama proyek wajib diisi.');
      return;
    }
    if (baseUrl.trim() && !isSafeHttpUrl(baseUrl.trim())) {
      setError('URL base harus diawali https:// atau http://');
      return;
    }
    if (targetSheetUrl.trim() && !isValidSpreadsheetRef(targetSheetUrl.trim())) {
      setError('Link atau ID Google Spreadsheet tidak valid.');
      return;
    }
    setSaving(true);
    try {
      const now = new Date().toISOString();
      await onSubmit({
        project_id: project?.project_id || `prj_${Date.now().toString(36)}`,
        project_name: name.trim(),
        client_name: clientName.trim(),
        client_phone: clientPhone.trim(),
        event_type: eventType.trim() || 'Pernikahan',
        event_date: eventDate,
        status,
        base_url: baseUrl.trim().replace(/\/+$/, ''),
        url_param: urlParam.trim() || 'to',
        url_mode: urlMode,
        target_sheet_url: targetSheetUrl.trim(),
        target_sheet_tab: targetSheetTab.trim() || 'DaftarTamu',
        wa_template: waTemplate.trim() || defaultWaTemplate,
        notes: notes.trim(),
        created_at: project?.created_at || now,
        updated_at: now,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? 'Tambah Proyek Undangan' : 'Edit Proyek Undangan'}
      subtitle="URL base disimpan di database Google Sheets agar mudah diubah kapan saja."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSave} className="space-y-4">
        {error && (
          <p className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-semibold text-[#0F172A]">Nama Proyek *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Pernikahan Hendra & Aulia"
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">Nama Pelanggan</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Nama klien / pemesan"
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">No. WA Pelanggan</label>
            <input
              type="tel"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="0812..."
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">Jenis Acara</label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="Pernikahan">Pernikahan</option>
              <option value="Khitanan">Khitanan</option>
              <option value="Ulang Tahun">Ulang Tahun</option>
              <option value="Korporat">Korporat</option>
              <option value="Syukuran">Syukuran</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">Tanggal Acara</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">Status Proyek</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((s) => (
                <option key={s} value={s}>
                  {PROJECT_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">Mode URL Personal</label>
            <select
              value={urlMode}
              onChange={(e) => setUrlMode(e.target.value as UrlMode)}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="HYBRID">Nama + Token Unik (Disarankan)</option>
              <option value="TOKEN">Token Unik Saja (Privasi)</option>
              <option value="PARAM">Parameter Nama Saja</option>
              <option value="LEGACY_SHEET">Token Rumus Sheet Lama (undangan 1 &amp; 2)</option>
            </select>
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-semibold text-[#0F172A]">
              URL Base Undangan
            </label>
            <input
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://nama-undangan.github.io/hendra-aulia"
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">Nama Parameter URL</label>
            <input
              type="text"
              value={urlParam}
              onChange={(e) => setUrlParam(e.target.value)}
              placeholder="to"
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">
              Nama Tab Daftar Tamu (Sheet Tujuan)
            </label>
            <input
              type="text"
              value={targetSheetTab}
              onChange={(e) => setTargetSheetTab(e.target.value)}
              placeholder="DaftarTamu"
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-semibold text-[#0F172A]">
              Link Google Spreadsheet Undangan (Opsional — Sinkronisasi Otomatis)
            </label>
            <input
              type="text"
              value={targetSheetUrl}
              onChange={(e) => setTargetSheetUrl(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/.../edit"
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
            />
            <p className="text-[11px] text-slate-500">
              Tempel link atau ID Spreadsheet undangan lama agar tamu bisa ditarik otomatis &amp;
              penambahan tamu baru langsung masuk ke tab <code>{targetSheetTab || 'DaftarTamu'}</code>.
            </p>
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-semibold text-[#0F172A]">
              Template Pesan WhatsApp
            </label>
            <textarea
              rows={5}
              value={waTemplate}
              onChange={(e) => setWaTemplate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono leading-relaxed"
            />
            <p className="text-[11px] text-slate-500">
              Variabel tersedia: <code>{'{nama_tamu}'}</code>, <code>{'{nama_proyek}'}</code>,{' '}
              <code>{'{jenis_acara}'}</code>, <code>{'{tanggal_acara}'}</code>,{' '}
              <code>{'{link_undangan}'}</code>, <code>{'{token}'}</code>
            </p>
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-semibold text-[#0F172A]">Catatan Internal</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan progres untuk admin..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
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
            {saving ? 'Menyimpan...' : isNew ? 'Simpan Proyek' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
