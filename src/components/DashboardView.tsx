import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, ChevronDown, ChevronUp, Plus } from 'lucide-react';
import type { GlobalStats, Guest, Project, SendLog } from '../types/ims';
import {
  computeProjectStats,
  formatDateTime,
  formatShortDate,
  LOG_ACTION_LABELS,
} from '../utils/imsHelpers';
import { EmptyState, ProjectStatusText } from './ui/Primitives';

interface DashboardViewProps {
  projects: Project[];
  guests: Guest[];
  logs: SendLog[];
  globalStats: GlobalStats;
  onOpenProject: (projectId: string) => void;
  onCreateProject: () => void;
  onGoToProjects: () => void;
  onGoToActivity: () => void;
}

const PIE_COLORS = ['#15803D', '#B89146', '#64748B', '#B91C1C'];

export default function DashboardView({
  projects,
  guests,
  logs,
  globalStats,
  onOpenProject,
  onCreateProject,
  onGoToProjects,
  onGoToActivity,
}: DashboardViewProps) {
  const [showMoreCharts, setShowMoreCharts] = useState(false);

  const projectBarData = projects.slice(0, 6).map((p) => {
    const st = computeProjectStats(guests, p.project_id);
    const shortLabel =
      p.project_name.length > 14 ? `${p.project_name.slice(0, 13)}…` : p.project_name;
    return {
      name: shortLabel,
      Terkonfirmasi: st.confirmed,
      Belum: st.unsent,
    };
  });

  const dailyMap = new Map<string, { label: string; waOpened: number; confirmed: number }>();
  const orderedLogs = [...logs].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
  for (const log of orderedLogs) {
    if (log.action !== 'WA_OPENED' && log.action !== 'SENT_CONFIRMED') continue;
    const key = log.created_at.slice(0, 10);
    if (!key) continue;
    const existing = dailyMap.get(key) || {
      label: formatShortDate(key).slice(0, 6),
      waOpened: 0,
      confirmed: 0,
    };
    if (log.action === 'WA_OPENED') existing.waOpened += 1;
    if (log.action === 'SENT_CONFIRMED') existing.confirmed += 1;
    dailyMap.set(key, existing);
  }
  const deliveryTrend = Array.from(dailyMap.values()).slice(-10);

  const pieData = [
    { name: 'Terkonfirmasi', value: globalStats.totalConfirmed },
    { name: 'WA Dibuka', value: globalStats.totalWaOpened },
    { name: 'Belum Dikirim', value: globalStats.totalPending },
    { name: 'Gagal', value: globalStats.totalFailed },
  ].filter((d) => d.value > 0);

  const projectMap = new Map(projects.map((p) => [p.project_id, p]));
  const recentLogs = logs.slice(0, 4);

  return (
    <div className="space-y-6 animate-ims-in">
      {/* Clean Navy Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#131F36] to-[#1E293B] text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E4C680]">
            Ringkasan Undangan
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-snug">
            {globalStats.totalProjects} proyek aktif dikelola dalam satu tempat.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed tabular-nums">
            <strong className="text-white">{globalStats.totalConfirmed}</strong> dari{' '}
            <strong className="text-white">{globalStats.totalGuests}</strong> tamu sudah
            terkonfirmasi terkirim ({globalStats.progress}%).
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          {/* Minimal progress ring */}
          <div className="hidden sm:flex items-center justify-center w-20 h-20 rounded-full border-[5px] border-slate-700/80 relative">
            <svg className="w-20 h-20 -rotate-90 absolute inset-0" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r="35"
                fill="none"
                stroke="#C5A059"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={`${Math.min(100, globalStats.progress) * 2.2} 220`}
              />
            </svg>
            <span className="font-mono text-base font-semibold text-white tabular-nums">
              {Math.round(globalStats.progress)}%
            </span>
          </div>

          <button
            type="button"
            onClick={onCreateProject}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#D4B26E] text-[#0F172A] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Proyek Baru
          </button>
        </div>
      </section>

      {/* 4 Clean, Airy KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Total Proyek</p>
          <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">
            {globalStats.totalProjects}
          </p>
          <p className="text-[11px] text-slate-400 tabular-nums">
            {globalStats.totalCustomers} pelanggan
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Total Tamu</p>
          <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">
            {globalStats.totalGuests}
          </p>
          <p className="text-[11px] text-slate-400">semua proyek</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Sudah Terkirim</p>
          <p className="font-mono text-3xl font-semibold text-emerald-700 tabular-nums">
            {globalStats.totalConfirmed}
          </p>
          <p className="text-[11px] text-slate-400 tabular-nums">{globalStats.progress}% selesai</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Belum Dikirim</p>
          <p className="font-mono text-3xl font-semibold text-[#9E7A34] tabular-nums">
            {globalStats.totalUnsent}
          </p>
          <p className="text-[11px] text-slate-400 tabular-nums">
            {globalStats.totalWaOpened} WA dibuka
          </p>
        </div>
      </div>

      {/* Direct Project Cards — 1-click access right from Dashboard */}
      {projects.length === 0 ? (
        <EmptyState
          title="Belum ada proyek undangan"
          description="Buat proyek pertama Anda untuk mulai mengelola daftar tamu dan mengirim undangan via WhatsApp."
          actionLabel="Tambah Proyek Pertama"
          onAction={onCreateProject}
        />
      ) : (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#0F172A]">Proyek Anda</h2>
            <button
              type="button"
              onClick={onGoToProjects}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E7A34] hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
            >
              Kelola Semua
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {projects.slice(0, 6).map((p) => {
              const st = computeProjectStats(guests, p.project_id);
              return (
                <article
                  key={p.project_id}
                  onClick={() => onOpenProject(p.project_id)}
                  className="group rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-[#C5A059] transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-500">
                        {p.event_type} · {formatShortDate(p.event_date)}
                      </p>
                      <h3 className="text-base font-semibold text-[#0F172A] mt-0.5 truncate group-hover:text-[#9E7A34] transition-colors">
                        {p.project_name}
                      </h3>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {p.client_name || '-'}
                      </p>
                    </div>
                    <ProjectStatusText status={p.status} />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between text-xs tabular-nums">
                      <span className="text-slate-600">
                        <strong className="text-emerald-700 font-mono">{st.confirmed}</strong> /{' '}
                        <span className="font-mono">{st.total}</span> tamu terkirim
                      </span>
                      <span className="font-mono font-semibold text-[#0F172A]">{st.progress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0F172A] group-hover:bg-[#C5A059] transition-all duration-300"
                        style={{ width: `${Math.min(100, st.progress)}%` }}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Calm Primary Chart + Compact Recent Activity */}
      {projects.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A]">Progres per Proyek</h2>
                <p className="text-xs text-slate-500">Perbandingan terkirim dan belum dikirim</p>
              </div>
              <button
                type="button"
                onClick={() => setShowMoreCharts((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E7A34] hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
              >
                {showMoreCharts ? 'Sembunyikan Detail' : 'Statistik Lengkap'}
                {showMoreCharts ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={projectBarData}
                  margin={{ top: 4, right: 8, left: -20, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Terkonfirmasi" stackId="a" fill="#0F172A" />
                  <Bar dataKey="Belum" stackId="a" fill="#D4B26E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-[#0F172A]">Aktivitas Terbaru</h2>
              <button
                type="button"
                onClick={onGoToActivity}
                className="text-xs font-semibold text-[#9E7A34] hover:text-[#0F172A] cursor-pointer"
              >
                Semua
              </button>
            </div>
            <div className="divide-y divide-slate-100 flex-1">
              {recentLogs.length === 0 ? (
                <p className="p-5 text-xs text-slate-400">Belum ada aktivitas tercatat.</p>
              ) : (
                recentLogs.map((log) => {
                  const prj = projectMap.get(log.project_id);
                  return (
                    <div key={log.log_id} className="px-5 py-3 space-y-0.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-xs font-semibold text-[#0F172A] truncate">
                          {log.guest_name || LOG_ACTION_LABELS[log.action]}
                        </p>
                        <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap tabular-nums">
                          {formatDateTime(log.created_at)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {LOG_ACTION_LABELS[log.action] || log.action}
                        {prj ? ` · ${prj.project_name}` : ''}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Optional Expanded Charts (hidden by default so Dashboard stays calm & uncluttered) */}
      {showMoreCharts && projects.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-ims-in">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#0F172A]">Distribusi Status Tamu</h3>
            {pieData.length === 0 ? (
              <p className="text-xs text-slate-400 py-10 text-center">Belum ada data tamu</p>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="h-[180px] w-full sm:w-1/2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={72}
                        paddingAngle={2}
                      >
                        {pieData.map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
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
                <div className="w-full sm:w-1/2 space-y-2 text-xs tabular-nums">
                  {pieData.map((entry, idx) => (
                    <div key={entry.name} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-slate-600">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                        />
                        {entry.name}
                      </span>
                      <span className="font-mono font-semibold text-[#0F172A]">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#0F172A]">Tren Pengiriman Harian</h3>
            {deliveryTrend.length === 0 ? (
              <p className="text-xs text-slate-400 py-10 text-center">Belum ada riwayat harian</p>
            ) : (
              <div className="h-[180px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={deliveryTrend}
                    margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={{ stroke: '#E2E8F0' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="confirmed"
                      name="Terkonfirmasi"
                      stroke="#0F172A"
                      fill="#0F172A"
                      fillOpacity={0.14}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="waOpened"
                      name="WA Dibuka"
                      stroke="#B89146"
                      fill="#B89146"
                      fillOpacity={0.14}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
