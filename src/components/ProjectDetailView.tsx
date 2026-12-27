import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type {
  Guest,
  GuestStatus,
  MessageTemplate,
  Project,
  ProjectTab,
  SendLog,
  UrlMode,
} from '../types/ims';
import {
  buildPersonalUrl,
  buildWaMeUrl,
  computeProjectStats,
  copyToClipboard,
  exportGuestsToFile,
  formatDateTime,
  formatShortDate,
  generateGuestToken,
  generateId,
  isSafeHttpUrl,
  isValidSpreadsheetRef,
  LOG_ACTION_LABELS,
  normalizePhone,
  parseGuestsFromFile,
  PROJECT_STATUS_LABELS,
  renderWhatsAppMessage,
} from '../utils/imsHelpers';
import { BatchWhatsAppModal, GuestDetailModal, GuestFormModal } from './GuestModals';
import { ConfirmDialog, EmptyState, GuestStatusText, ProjectStatusText } from './ui/Primitives';

interface ProjectDetailViewProps {
  project: Project;
  guests: Guest[];
  templates: MessageTemplate[];
  logs: SendLog[];
  onBack: () => void;
  onSaveProject: (project: Project, isNew: boolean) => Promise<void>;
  onDeleteProject: (projectId: string) => Promise<void>;
  onDuplicateProject: (projectId: string) => Promise<void>;
  onSaveGuest: (guest: Guest, isNew: boolean) => Promise<void>;
  onBulkCreateGuests: (projectId: string, newGuests: Guest[]) => Promise<void>;
  onDeleteGuest: (guestId: string) => Promise<void>;
  onUpdateGuestStatus: (
    guestId: string,
    status: GuestStatus,
    channel: 'WHATSAPP' | 'MANUAL' | 'SYSTEM',
    note?: string
  ) => Promise<void>;
  onBulkUpdateGuestStatus: (guestIds: string[], status: GuestStatus, note?: string) => Promise<void>;
  onSaveTemplate: (template: MessageTemplate) => Promise<void>;
  onSyncGuestsFromSheet: (projectId: string) => Promise<void>;
  onNotify: (msg: string, tone?: 'success' | 'error' | 'default') => void;
}

const TABS: Array<{ id: ProjectTab; label: string }> = [
  { id: 'all_guests', label: 'Daftar Tamu' },
  { id: 'overview', label: 'Ringkasan' },
  { id: 'templates', label: 'Link & Pesan' },
  { id: 'logs', label: 'Riwayat' },
  { id: 'settings', label: 'Pengaturan' },
];

const PIE_COLORS = ['#15803D', '#B89146', '#64748B', '#B91C1C'];

export default function ProjectDetailView({
  project,
  guests,
  templates,
  logs,
  onBack,
  onSaveProject,
  onDeleteProject,
  onDuplicateProject,
  onSaveGuest,
  onBulkCreateGuests,
  onDeleteGuest,
  onUpdateGuestStatus,
  onBulkUpdateGuestStatus,
  onSaveTemplate,
  onSyncGuestsFromSheet,
  onNotify,
}: ProjectDetailViewProps) {
  const [activeTab, setActiveTab] = useState<ProjectTab>('all_guests');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | GuestStatus>('ALL');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingGuest, setEditingGuest] = useState<Guest | null | 'new'>(null);
  const [detailGuestId, setDetailGuestId] = useState<string | null>(null);
  const [deletingGuest, setDeletingGuest] = useState<Guest | null>(null);
  const [deletingProject, setDeletingProject] = useState(false);
  const [batchGuests, setBatchGuests] = useState<Guest[] | null>(null);
  const [importing, setImporting] = useState(false);
  const [syncingSheet, setSyncingSheet] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Template URL editor local state
  const [tplBaseUrl, setTplBaseUrl] = useState(project.base_url);
  const [tplParam, setTplParam] = useState(project.url_param);
  const [tplMode, setTplMode] = useState<UrlMode>(project.url_mode);
  const [tplBody, setTplBody] = useState(project.wa_template);
  const [sampleName, setSampleName] = useState('Bpk. H. Gunawan & Keluarga');
  const [savingTpl, setSavingTpl] = useState(false);

  // Settings tab local state
  const [editProject, setEditProject] = useState<Project>(project);
  const [savingSettings, setSavingSettings] = useState(false);

  const projectGuests = useMemo(
    () => guests.filter((g) => g.project_id === project.project_id),
    [guests, project.project_id]
  );
  const projectLogs = useMemo(
    () => logs.filter((l) => l.project_id === project.project_id),
    [logs, project.project_id]
  );
  const stats = useMemo(
    () => computeProjectStats(guests, project.project_id),
    [guests, project.project_id]
  );

  const detailGuest = detailGuestId
    ? projectGuests.find((g) => g.guest_id === detailGuestId) || null
    : null;

  const displayedGuests = useMemo(() => {
    return projectGuests.filter((g) => {
      if (statusFilter === 'PENDING' && g.status === 'SENT_CONFIRMED') return false;
      if (statusFilter !== 'ALL' && statusFilter !== 'PENDING' && g.status !== statusFilter) {
        return false;
      }
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.phone.toLowerCase().includes(q) ||
        g.phone_normalized.toLowerCase().includes(q) ||
        g.group_label.toLowerCase().includes(q)
      );
    });
  }, [projectGuests, statusFilter, query]);

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (displayedGuests.length > 0 && displayedGuests.every((g) => selectedIds.has(g.guest_id))) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(displayedGuests.map((g) => g.guest_id)));
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImporting(true);
    try {
      const rows = await parseGuestsFromFile(file);
      const now = new Date().toISOString();
      const newGuests: Guest[] = rows.map((r) => {
        const token = generateGuestToken(10);
        return {
          guest_id: generateId('gst'),
          project_id: project.project_id,
          name: r.name,
          phone: r.phone,
          phone_normalized: normalizePhone(r.phone),
          group_label: r.group_label,
          token,
          personal_url: buildPersonalUrl(
            project.base_url,
            project.url_param,
            project.url_mode,
            r.name,
            token
          ),
          status: 'PENDING',
          admin_note: r.admin_note,
          wa_open_count: 0,
          last_wa_opened_at: '',
          sent_confirmed_at: '',
          created_at: now,
          updated_at: now,
        };
      });
      await onBulkCreateGuests(project.project_id, newGuests);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal membaca file impor.', 'error');
    } finally {
      setImporting(false);
    }
  };

  const handleQuickWa = async (g: Guest) => {
    const url = buildPersonalUrl(
      project.base_url,
      project.url_param,
      project.url_mode,
      g.name,
      g.token
    );
    const msg = renderWhatsAppMessage(project.wa_template, {
      nama_tamu: g.name,
      nama_proyek: project.project_name,
      nama_klien: project.client_name,
      jenis_acara: project.event_type,
      tanggal_acara: formatShortDate(project.event_date),
      link_undangan: url,
      token: g.token,
      grup: g.group_label,
    });
    window.open(buildWaMeUrl(g.phone, msg), '_blank', 'noopener,noreferrer');
    await onUpdateGuestStatus(
      g.guest_id,
      'WA_OPENED',
      'WHATSAPP',
      'WhatsApp dibuka dari daftar tamu proyek.'
    );
  };

  const pieData = [
    { name: 'Terkonfirmasi', value: stats.confirmed },
    { name: 'WA Dibuka', value: stats.waOpened },
    { name: 'Belum Dikirim', value: stats.pending },
    { name: 'Gagal', value: stats.failed },
  ].filter((d) => d.value > 0);

  const previewPersonalUrl = buildPersonalUrl(
    tplBaseUrl,
    tplParam,
    tplMode,
    sampleName,
    'Ab3k9Zp2Qx'
  );
  const previewWaMsg = renderWhatsAppMessage(tplBody, {
    nama_tamu: sampleName,
    nama_proyek: project.project_name,
    nama_klien: project.client_name,
    jenis_acara: project.event_type,
    tanggal_acara: formatShortDate(project.event_date),
    link_undangan: previewPersonalUrl,
    token: 'Ab3k9Zp2Qx',
    grup: 'VIP',
  });

  const isGuestTableTab =
    activeTab === 'all_guests' || activeTab === 'unsent' || activeTab === 'sent';

  return (
    <div className="space-y-5 animate-ims-in">
      {/* Header back & project title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Daftar Proyek
          </button>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-xl sm:text-2xl font-semibold text-[#0F172A] tracking-tight">
              {project.project_name}
            </h1>
            <ProjectStatusText status={project.status} />
          </div>
          <p className="text-xs text-slate-500">
            {project.client_name || '-'} · {project.event_type} · {formatShortDate(project.event_date)}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setEditingGuest('new')}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Tamu
          </button>
        </div>
      </div>

      {/* Compact Navy Summary Strip */}
      <div className="rounded-xl bg-[#0F172A] text-white p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-5 gap-4 items-center">
        <div>
          <p className="text-[11px] text-slate-400">Total Tamu</p>
          <p className="font-mono text-2xl font-semibold tabular-nums">{stats.total}</p>
        </div>
        <div>
          <p className="text-[11px] text-slate-400">Terkonfirmasi</p>
          <p className="font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
            {stats.confirmed}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-400">Belum Dikirim</p>
          <p className="font-mono text-2xl font-semibold text-[#E4C680] tabular-nums">
            {stats.unsent}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-400">WA Dibuka</p>
          <p className="font-mono text-2xl font-semibold text-amber-300 tabular-nums">
            {stats.waOpened}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 space-y-1.5">
          <div className="flex items-baseline justify-between text-xs tabular-nums">
            <span className="text-slate-400">Progres</span>
            <span className="font-mono font-semibold text-[#E4C680]">{stats.progress}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#C5A059] transition-all duration-300"
              style={{ width: `${Math.min(100, stats.progress)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 5 Clean Primary Tabs */}
      <div className="border-b border-slate-200 overflow-x-auto">
        <nav className="flex items-center gap-1 min-w-max" aria-label="Tab detail proyek">
          {TABS.map((t) => {
            const count = t.id === 'all_guests' ? stats.total : null;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id);
                  setSelectedIds(new Set());
                }}
                className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === t.id
                    ? 'border-[#0F172A] text-[#0F172A]'
                    : 'border-transparent text-slate-500 hover:text-[#0F172A]'
                }`}
              >
                {t.label}
                {count !== null && (
                  <span className="ml-1.5 font-mono text-[11px] text-slate-400 tabular-nums">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* TAB 1: RINGKASAN */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { label: 'Total Tamu', value: stats.total, color: 'text-[#0F172A]' },
              { label: 'Terkonfirmasi', value: stats.confirmed, color: 'text-emerald-700' },
              { label: 'Belum Dikirim', value: stats.unsent, color: 'text-[#9E7A34]' },
              { label: 'WA Dibuka', value: stats.waOpened, color: 'text-amber-700' },
              { label: 'Progres', value: `${stats.progress}%`, color: 'text-[#0F172A]' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-white p-4 space-y-1"
              >
                <p className="text-[11px] font-medium text-slate-500">{item.label}</p>
                <p className={`font-mono text-2xl font-semibold tabular-nums ${item.color}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-[#0F172A]">Progres Proyek</h2>
                <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                  {stats.confirmed} / {stats.total} tamu ({stats.progress}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0F172A] transition-all"
                  style={{ width: `${Math.min(100, stats.progress)}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs">
                <div className="space-y-1">
                  <p className="text-slate-500">URL Base Undangan</p>
                  <p className="font-mono text-[#0F172A] break-all">
                    {project.base_url || 'Belum diatur'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-500">Mode &amp; Parameter URL</p>
                  <p className="font-mono text-[#0F172A]">
                    {project.url_mode} · ?{project.url_param}=
                  </p>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-slate-500">Catatan Internal</p>
                  <p className="text-slate-700 leading-relaxed">{project.notes || '-'}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('PENDING');
                    setActiveTab('all_guests');
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold cursor-pointer"
                >
                  Lihat Belum Dikirim ({stats.unsent})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('templates')}
                  className="min-h-[40px] px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
                >
                  Atur Template URL &amp; WA
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A]">Komposisi Status</h2>
                <p className="text-xs text-slate-500">Khusus proyek ini</p>
              </div>
              {pieData.length === 0 ? (
                <p className="text-xs text-slate-400 py-10 text-center">Belum ada tamu</p>
              ) : (
                <div className="h-[180px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={2}
                      >
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0F172A',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#FFFFFF',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 tabular-nums">
                <span>Terkonfirmasi: <strong>{stats.confirmed}</strong></span>
                <span>WA Dibuka: <strong>{stats.waOpened}</strong></span>
                <span>Pending: <strong>{stats.pending}</strong></span>
                <span>Gagal: <strong>{stats.failed}</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: DAFTAR TAMU (dengan filter Semua / Belum Dikirim / Sudah Dikirim / Gagal) */}
      {isGuestTableTab && (
        <div className="space-y-4">
          {/* Segmented quick status filter */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit">
            {[
              { id: 'ALL' as const, label: `Semua (${stats.total})` },
              { id: 'PENDING' as const, label: `Belum Dikirim (${stats.unsent})` },
              { id: 'SENT_CONFIRMED' as const, label: `Sudah Dikirim (${stats.confirmed})` },
              { id: 'WA_OPENED' as const, label: `WA Dibuka (${stats.waOpened})` },
              { id: 'FAILED' as const, label: `Gagal (${stats.failed})` },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setStatusFilter(chip.id);
                  setSelectedIds(new Set());
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  statusFilter === chip.id
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama, nomor WA, atau grup..."
                className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                disabled={syncingSheet}
                onClick={async () => {
                  if (!project.target_sheet_url?.trim()) {
                    setActiveTab('settings');
                    onNotify(
                      'Isi Link Google Spreadsheet Undangan terlebih dahulu di tab Pengaturan.',
                      'default'
                    );
                    return;
                  }
                  setSyncingSheet(true);
                  try {
                    await onSyncGuestsFromSheet(project.project_id);
                  } finally {
                    setSyncingSheet(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-[#C5A059]/60 bg-[#FBF7EE] hover:bg-[#F7F0E1] text-xs font-semibold text-[#7A5D24] cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingSheet ? 'animate-spin' : ''}`} />
                {syncingSheet ? 'Menarik...' : 'Ambil Tamu dari Sheet'}
              </button>
              <button
                type="button"
                disabled={importing}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5" />
                {importing ? 'Mengimpor...' : 'Impor Excel/CSV'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await exportGuestsToFile(project, projectGuests, 'xlsx');
                    onNotify('File Excel diunduh.', 'success');
                  } catch {
                    onNotify('Gagal mengunduh file Excel.', 'error');
                  }
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Excel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await exportGuestsToFile(project, projectGuests, 'csv');
                    onNotify('File CSV diunduh.', 'success');
                  } catch {
                    onNotify('Gagal mengunduh file CSV.', 'error');
                  }
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                CSV
              </button>
            </div>
          </div>

          {/* Bulk action bar */}
          {selectedIds.size > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0F172A] text-white">
              <p className="text-xs font-semibold tabular-nums">
                {selectedIds.size} tamu dipilih
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const chosen = projectGuests.filter((g) => selectedIds.has(g.guest_id));
                    if (chosen.length > 0) setBatchGuests(chosen);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C5A059] hover:bg-[#D4B26E] text-[#0F172A] text-xs font-semibold cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Kirim WA Bertahap
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onBulkUpdateGuestStatus(
                      Array.from(selectedIds),
                      'SENT_CONFIRMED',
                      'Dikonfirmasi terkirim secara massal.'
                    );
                    setSelectedIds(new Set());
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Tandai Terkonfirmasi
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  className="px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          {displayedGuests.length === 0 ? (
            <EmptyState
              title="Belum ada tamu di tampilan ini"
              description="Tambahkan tamu secara manual atau impor daftar tamu sekaligus menggunakan file Excel (.xlsx) atau CSV."
              actionLabel="Tambah Tamu"
              onAction={() => setEditingGuest('new')}
            />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="scroll-x-clean">
                <table className="w-full text-left text-sm min-w-[760px]">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                      <th className="pl-5 pr-2 py-3 w-10">
                        <input
                          type="checkbox"
                          aria-label="Pilih semua tamu"
                          checked={
                            displayedGuests.length > 0 &&
                            displayedGuests.every((g) => selectedIds.has(g.guest_id))
                          }
                          onChange={toggleSelectAll}
                          className="w-4 h-4 rounded accent-[#0F172A] cursor-pointer"
                        />
                      </th>
                      <th className="px-3 py-3">Tamu</th>
                      <th className="px-3 py-3">WhatsApp</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3 text-right">WA Dibuka</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayedGuests.map((g) => {
                      const pUrl = buildPersonalUrl(
                        project.base_url,
                        project.url_param,
                        project.url_mode,
                        g.name,
                        g.token
                      );
                      return (
                        <tr key={g.guest_id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="pl-5 pr-2 py-3">
                            <input
                              type="checkbox"
                              aria-label={`Pilih ${g.name}`}
                              checked={selectedIds.has(g.guest_id)}
                              onChange={() => toggleSelect(g.guest_id)}
                              className="w-4 h-4 rounded accent-[#0F172A] cursor-pointer"
                            />
                          </td>
                          <td className="px-3 py-3">
                            <button
                              type="button"
                              onClick={() => setDetailGuestId(g.guest_id)}
                              className="text-left cursor-pointer group"
                            >
                              <p className="font-semibold text-[#0F172A] group-hover:text-[#9E7A34]">
                                {g.name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {g.group_label || 'Umum'} ·{' '}
                                <span className="font-mono">{g.token}</span>
                              </p>
                            </button>
                          </td>
                          <td className="px-3 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                            {g.phone_normalized || g.phone || '-'}
                          </td>
                          <td className="px-3 py-3">
                            <GuestStatusText status={g.status} />
                          </td>
                          <td className="px-3 py-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                            {g.wa_open_count}x
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                title="Salin link personal"
                                aria-label={`Salin link ${g.name}`}
                                onClick={async () => {
                                  if (!pUrl) {
                                    onNotify('Atur URL base proyek terlebih dahulu.', 'error');
                                    return;
                                  }
                                  const ok = await copyToClipboard(pUrl);
                                  onNotify(
                                    ok ? `Link ${g.name} disalin.` : 'Gagal menyalin.',
                                    ok ? 'success' : 'error'
                                  );
                                }}
                                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Buka WhatsApp"
                                aria-label={`Buka WhatsApp ${g.name}`}
                                onClick={() => handleQuickWa(g)}
                                className="min-h-[36px] px-2.5 inline-flex items-center gap-1 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                              >
                                <MessageCircle className="w-3.5 h-3.5 text-[#E4C680]" />
                                WA
                              </button>
                              {g.status !== 'SENT_CONFIRMED' && (
                                <button
                                  type="button"
                                  title="Tandai terkirim"
                                  aria-label={`Tandai ${g.name} terkirim`}
                                  onClick={() =>
                                    onUpdateGuestStatus(
                                      g.guest_id,
                                      'SENT_CONFIRMED',
                                      'MANUAL',
                                      'Dikonfirmasi terkirim dari tabel tamu.'
                                    )
                                  }
                                  className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                title="Detail tamu"
                                aria-label={`Detail ${g.name}`}
                                onClick={() => setDetailGuestId(g.guest_id)}
                                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                title="Edit tamu"
                                aria-label={`Edit ${g.name}`}
                                onClick={() => setEditingGuest(g)}
                                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Hapus tamu"
                                aria-label={`Hapus ${g.name}`}
                                onClick={() => setDeletingGuest(g)}
                                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: TEMPLATE URL & WHATSAPP */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Konfigurasi URL Base &amp; Template WA
            </h2>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0F172A]">
                URL Base Undangan
              </label>
              <input
                type="url"
                value={tplBaseUrl}
                onChange={(e) => setTplBaseUrl(e.target.value)}
                placeholder="https://nama-undangan.github.io/proyek"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#0F172A]">Parameter URL</label>
                <input
                  type="text"
                  value={tplParam}
                  onChange={(e) => setTplParam(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#0F172A]">Mode Link</label>
                <select
                  value={tplMode}
                  onChange={(e) => setTplMode(e.target.value as UrlMode)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="HYBRID">Nama + Token</option>
                  <option value="TOKEN">Token Saja (Privasi)</option>
                  <option value="PARAM">Nama Saja</option>
                  <option value="LEGACY_SHEET">Token Rumus Sheet Lama (undangan 1 &amp; 2)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Pesan WhatsApp
                </label>
                <div className="flex flex-wrap gap-1">
                  {['{nama_tamu}', '{link_undangan}', '{tanggal_acara}'].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setTplBody((prev) => `${prev} ${v}`)}
                      className="px-2 py-0.5 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[10px] font-mono text-slate-600 cursor-pointer"
                    >
                      +{v}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={7}
                value={tplBody}
                onChange={(e) => setTplBody(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={savingTpl}
                onClick={async () => {
                  if (tplBaseUrl.trim() && !isSafeHttpUrl(tplBaseUrl.trim())) {
                    onNotify('URL base harus diawali https:// atau http://', 'error');
                    return;
                  }
                  setSavingTpl(true);
                  try {
                    await onSaveProject(
                      {
                        ...project,
                        base_url: tplBaseUrl.trim().replace(/\/+$/, ''),
                        url_param: tplParam.trim() || 'to',
                        url_mode: tplMode,
                        wa_template: tplBody,
                        updated_at: new Date().toISOString(),
                      },
                      false
                    );
                  } finally {
                    setSavingTpl(false);
                  }
                }}
                className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingTpl ? 'Menyimpan...' : 'Terapkan ke Proyek'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onSaveTemplate({
                    template_id: generateId('tpl'),
                    project_id: project.project_id,
                    title: `Template ${project.project_name}`,
                    base_url: tplBaseUrl.trim(),
                    url_param: tplParam.trim() || 'to',
                    url_mode: tplMode,
                    wa_body: tplBody,
                    updated_at: new Date().toISOString(),
                  });
                }}
                className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                Simpan ke Pustaka Template
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#0F172A]">Pratinjau Langsung</h3>
                <input
                  type="text"
                  value={sampleName}
                  onChange={(e) => setSampleName(e.target.value)}
                  className="px-2.5 py-1 rounded border border-slate-200 text-xs max-w-[180px]"
                  aria-label="Nama contoh tamu"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <p className="text-[11px] font-semibold text-slate-500">Hasil URL Personal</p>
                <p className="font-mono text-xs text-[#0F172A] break-all">
                  {previewPersonalUrl || 'Masukkan URL base yang valid (https://...)'}
                </p>
              </div>

              <pre className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed max-h-[240px] overflow-y-auto">
                {previewWaMsg}
              </pre>

              <button
                type="button"
                onClick={async () => {
                  const ok = await copyToClipboard(previewWaMsg);
                  onNotify(
                    ok ? 'Pesan contoh disalin.' : 'Gagal menyalin pesan.',
                    ok ? 'success' : 'error'
                  );
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E7A34] hover:underline cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Salin Pesan Contoh
              </button>
            </div>

            {templates.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#0F172A]">Pustaka Template</h3>
                <div className="divide-y divide-slate-100">
                  {templates.map((tpl) => (
                    <div key={tpl.template_id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#0F172A] truncate">{tpl.title}</p>
                        <p className="text-[11px] font-mono text-slate-500">
                          {tpl.url_mode} · ?{tpl.url_param}=
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setTplParam(tpl.url_param);
                          setTplMode(tpl.url_mode);
                          setTplBody(tpl.wa_body);
                          if (tpl.base_url) setTplBaseUrl(tpl.base_url);
                          onNotify(`Template "${tpl.title}" dimuat.`, 'success');
                        }}
                        className="text-xs font-semibold text-[#9E7A34] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        Pakai
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: RIWAYAT PENGIRIMAN */}
      {activeTab === 'logs' &&
        (projectLogs.length === 0 ? (
          <EmptyState
            title="Belum ada riwayat pada proyek ini"
            description="Aktivitas pengiriman WhatsApp, konfirmasi manual, dan perubahan tamu akan otomatis tercatat di sini."
          />
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="scroll-x-clean">
              <table className="w-full text-left text-xs min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase">
                    <th className="px-5 py-3">Waktu</th>
                    <th className="px-4 py-3">Aksi</th>
                    <th className="px-4 py-3">Tamu</th>
                    <th className="px-5 py-3">Catatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {projectLogs.map((l) => (
                    <tr key={l.log_id}>
                      <td className="px-5 py-3 font-mono text-slate-500 whitespace-nowrap tabular-nums">
                        {formatDateTime(l.created_at)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#0F172A] whitespace-nowrap">
                        {LOG_ACTION_LABELS[l.action] || l.action}
                      </td>
                      <td className="px-4 py-3 text-[#0F172A]">{l.guest_name || '-'}</td>
                      <td className="px-5 py-3 text-slate-600">{l.note || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {/* TAB 7: PENGATURAN PROYEK */}
      {activeTab === 'settings' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 max-w-2xl">
          <h2 className="text-base font-semibold text-[#0F172A]">Pengaturan Proyek</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1 sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">Nama Proyek</label>
              <input
                type="text"
                value={editProject.project_name}
                onChange={(e) =>
                  setEditProject({ ...editProject, project_name: e.target.value })
                }
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0F172A]">Nama Pelanggan</label>
              <input
                type="text"
                value={editProject.client_name}
                onChange={(e) => setEditProject({ ...editProject, client_name: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0F172A]">Tanggal Acara</label>
              <input
                type="date"
                value={editProject.event_date}
                onChange={(e) => setEditProject({ ...editProject, event_date: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0F172A]">Status Proyek</label>
              <select
                value={editProject.status}
                onChange={(e) =>
                  setEditProject({
                    ...editProject,
                    status: e.target.value as Project['status'],
                  })
                }
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {(Object.keys(PROJECT_STATUS_LABELS) as Project['status'][]).map((s) => (
                  <option key={s} value={s}>
                    {PROJECT_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0F172A]">Jenis Acara</label>
              <input
                type="text"
                value={editProject.event_type}
                onChange={(e) => setEditProject({ ...editProject, event_type: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Link Google Spreadsheet Undangan (Sinkronisasi Otomatis)
              </label>
              <input
                type="text"
                value={editProject.target_sheet_url || ''}
                onChange={(e) =>
                  setEditProject({ ...editProject, target_sheet_url: e.target.value })
                }
                placeholder="https://docs.google.com/spreadsheets/d/.../edit"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Nama Tab Daftar Tamu
              </label>
              <input
                type="text"
                value={editProject.target_sheet_tab || 'DaftarTamu'}
                onChange={(e) =>
                  setEditProject({ ...editProject, target_sheet_tab: e.target.value })
                }
                placeholder="DaftarTamu"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                disabled={syncingSheet || !project.target_sheet_url?.trim()}
                onClick={async () => {
                  setSyncingSheet(true);
                  try {
                    await onSyncGuestsFromSheet(project.project_id);
                  } finally {
                    setSyncingSheet(false);
                  }
                }}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#C5A059]/60 bg-[#FBF7EE] hover:bg-[#F7F0E1] text-xs font-semibold text-[#7A5D24] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingSheet ? 'animate-spin' : ''}`} />
                {syncingSheet ? 'Menarik Data...' : 'Tarik Tamu Sekarang'}
              </button>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">Catatan Internal</label>
              <textarea
                rows={3}
                value={editProject.notes}
                onChange={(e) => setEditProject({ ...editProject, notes: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onDuplicateProject(project.project_id)}
                className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                Duplikasi Proyek
              </button>
              <button
                type="button"
                onClick={() => setDeletingProject(true)}
                className="min-h-[40px] px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 cursor-pointer"
              >
                Hapus Proyek
              </button>
            </div>
            <button
              type="button"
              disabled={savingSettings}
              onClick={async () => {
                if (
                  editProject.target_sheet_url?.trim() &&
                  !isValidSpreadsheetRef(editProject.target_sheet_url.trim())
                ) {
                  onNotify('Link atau ID Google Spreadsheet tidak valid.', 'error');
                  return;
                }
                setSavingSettings(true);
                try {
                  await onSaveProject(
                    { ...editProject, updated_at: new Date().toISOString() },
                    false
                  );
                } finally {
                  setSavingSettings(false);
                }
              }}
              className="min-h-[42px] px-5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {savingSettings ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {editingGuest && (
        <GuestFormModal
          project={project}
          guest={editingGuest === 'new' ? null : editingGuest}
          onClose={() => setEditingGuest(null)}
          onSave={onSaveGuest}
        />
      )}

      {detailGuest && (
        <GuestDetailModal
          project={project}
          guest={detailGuest}
          logs={projectLogs}
          onClose={() => setDetailGuestId(null)}
          onUpdateStatus={onUpdateGuestStatus}
          onUpdateNote={async (g, note) => {
            await onSaveGuest({ ...g, admin_note: note, updated_at: new Date().toISOString() }, false);
          }}
          onNotify={onNotify}
        />
      )}

      {batchGuests && (
        <BatchWhatsAppModal
          project={project}
          guests={batchGuests}
          onClose={() => setBatchGuests(null)}
          onUpdateStatus={onUpdateGuestStatus}
          onNotify={onNotify}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingGuest)}
        onClose={() => setDeletingGuest(null)}
        title="Hapus Tamu?"
        description={`Tamu "${deletingGuest?.name || ''}" akan dihapus dari proyek ini.`}
        onConfirm={async () => {
          if (!deletingGuest) return;
          await onDeleteGuest(deletingGuest.guest_id);
          setDeletingGuest(null);
        }}
      />

      <ConfirmDialog
        open={deletingProject}
        onClose={() => setDeletingProject(false)}
        title="Hapus Proyek Ini?"
        description={`Proyek "${project.project_name}" beserta seluruh ${stats.total} tamu akan dihapus permanen.`}
        confirmLabel="Ya, Hapus Proyek"
        onConfirm={async () => {
          await onDeleteProject(project.project_id);
          setDeletingProject(false);
          onBack();
        }}
      />
    </div>
  );
}
