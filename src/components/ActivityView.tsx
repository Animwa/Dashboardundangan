import { useState } from 'react';
import { Search } from 'lucide-react';
import type { Project, SendLog } from '../types/ims';
import { formatDateTime, LOG_ACTION_LABELS } from '../utils/imsHelpers';
import { EmptyState } from './ui/Primitives';

interface ActivityViewProps {
  logs: SendLog[];
  projects: Project[];
  onOpenProject: (projectId: string) => void;
}

export default function ActivityView({ logs, projects, onOpenProject }: ActivityViewProps) {
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [projectFilter, setProjectFilter] = useState('ALL');

  const projectMap = new Map(projects.map((p) => [p.project_id, p]));

  const filtered = logs.filter((log) => {
    if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
    if (projectFilter !== 'ALL' && log.project_id !== projectFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      log.guest_name.toLowerCase().includes(q) ||
      log.note.toLowerCase().includes(q) ||
      (projectMap.get(log.project_id)?.project_name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 animate-ims-in">
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari tamu, proyek, atau catatan aktivitas..."
            className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />
        </div>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#0F172A]"
        >
          <option value="ALL">Semua Proyek</option>
          {projects.map((p) => (
            <option key={p.project_id} value={p.project_id}>
              {p.project_name}
            </option>
          ))}
        </select>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#0F172A]"
        >
          <option value="ALL">Semua Aksi</option>
          <option value="WA_OPENED">WhatsApp Dibuka</option>
          <option value="SENT_CONFIRMED">Terkirim Dikonfirmasi</option>
          <option value="MARKED_FAILED">Ditandai Gagal</option>
          <option value="GUEST_IMPORTED">Impor Tamu</option>
          <option value="PROJECT_CREATED">Proyek Dibuat</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Belum ada riwayat aktivitas"
          description="Setiap aksi penambahan proyek, impor tamu, pembukaan WhatsApp, dan konfirmasi terkirim akan tercatat otomatis di tab SEND_LOGS."
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="scroll-x-clean">
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                  <th className="px-5 py-3">Waktu</th>
                  <th className="px-4 py-3">Aksi</th>
                  <th className="px-4 py-3">Tamu / Subjek</th>
                  <th className="px-4 py-3">Proyek</th>
                  <th className="px-5 py-3">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((log) => {
                  const prj = projectMap.get(log.project_id);
                  return (
                    <tr key={log.log_id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                        {formatDateTime(log.created_at)}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                        {LOG_ACTION_LABELS[log.action] || log.action}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-[#0F172A]">
                        {log.guest_name || '-'}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {prj ? (
                          <button
                            type="button"
                            onClick={() => onOpenProject(prj.project_id)}
                            className="text-[#9E7A34] hover:underline font-medium cursor-pointer"
                          >
                            {prj.project_name}
                          </button>
                        ) : (
                          <span className="text-slate-400">Sistem</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600">{log.note || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
