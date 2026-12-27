import { useState } from 'react';
import { Check, Copy, KeyRound, Save, Shield } from 'lucide-react';
import type { AppSettings, AuthState } from '../types/ims';
import { copyToClipboard } from '../utils/imsHelpers';

interface SettingsViewProps {
  settings: AppSettings;
  auth: AuthState;
  onSaveSettings: (settings: AppSettings) => Promise<void>;
  onChangePin: (currentPin: string, newPin: string) => Promise<boolean>;
  onNotify: (msg: string, tone?: 'success' | 'error' | 'default') => void;
  onSwitchToLive: () => void;
}

const SHEET_SCHEMA = [
  {
    tab: 'ADMIN',
    cols: 'audit metadata (PIN hash, salt, iterasi & session hash disimpan aman di Script Properties Apps Script)',
  },
  {
    tab: 'PROJECTS',
    cols: 'project_id, project_name, client_name, client_phone, event_type, event_date, status, base_url, url_param, url_mode, wa_template, notes, created_at, updated_at, target_sheet_url, target_sheet_tab',
  },
  {
    tab: 'TEMPLATES',
    cols: 'template_id, project_id, title, base_url, url_param, url_mode, wa_body, updated_at',
  },
  {
    tab: 'GUESTS',
    cols: 'guest_id, project_id, name, phone, phone_normalized, group_label, token, personal_url, status, admin_note, wa_open_count, last_wa_opened_at, sent_confirmed_at, created_at, updated_at',
  },
  {
    tab: 'SEND_LOGS',
    cols: 'log_id, project_id, guest_id, guest_name, action, channel, note, actor, created_at',
  },
  {
    tab: 'SETTINGS',
    cols: 'key, value, description',
  },
];

export default function SettingsView({
  settings,
  auth,
  onSaveSettings,
  onChangePin,
  onNotify,
  onSwitchToLive,
}: SettingsViewProps) {
  const [form, setForm] = useState<AppSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinBusy, setPinBusy] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(form);
    } finally {
      setSaving(false);
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 6) {
      onNotify('PIN baru minimal 6 karakter.', 'error');
      return;
    }
    setPinBusy(true);
    try {
      const ok = await onChangePin(currentPin.trim(), newPin.trim());
      if (ok) {
        setCurrentPin('');
        setNewPin('');
      }
    } finally {
      setPinBusy(false);
    }
  };

  const ghWorkflowCmd = `git init\ngit rm -r --cached --ignore-unmatch apps-script Code.gs public/assets/aistudio .aistudio src/assets/images .env .env.local\ngit remote remove origin 2>$null\ngit remote add origin https://github.com/Animwa/Dashboardundangan.git\ngit add .\ngit commit -m "Deploy Invitation Management System ke GitHub Pages"\ngit branch -M main\ngit push -u origin main`;

  return (
    <div className="space-y-6 animate-ims-in max-w-4xl">
      {/* Connection status card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#9E7A34]" />
            Status Koneksi Backend
          </h2>
          <p className="text-xs text-slate-600">
            {auth.isDemo
              ? 'Sedang berjalan pada Mode Pratinjau Lokal (data contoh di memori browser).'
              : `Terhubung ke Google Apps Script / Gateway: ${auth.apiUrl}`}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSwitchToLive}
            className="min-h-[38px] px-3.5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {auth.isDemo ? 'Hubungkan Backend' : 'Ganti Server'}
          </button>
        </div>
      </section>

      {/* General Settings */}
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
      >
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">Pengaturan Default Bisnis</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tersimpan di tab SETTINGS Google Sheets dan diterapkan saat membuat proyek baru.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">Nama Bisnis / Studio</label>
            <input
              type="text"
              value={form.business_name}
              onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">
              Parameter URL Default
            </label>
            <input
              type="text"
              value={form.default_url_param}
              onChange={(e) => setForm({ ...form, default_url_param: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">
              Jeda Kirim WA Bertahap (detik)
            </label>
            <input
              type="number"
              min={1}
              max={15}
              value={form.batch_delay_seconds}
              onChange={(e) => setForm({ ...form, batch_delay_seconds: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#0F172A]">
              Masa Berlaku Sesi Login (jam)
            </label>
            <input
              type="number"
              min={1}
              max={72}
              value={form.session_ttl_hours}
              onChange={(e) => setForm({ ...form, session_ttl_hours: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-semibold text-[#0F172A]">
              Template Pesan WhatsApp Default
            </label>
            <textarea
              rows={5}
              value={form.default_wa_template}
              onChange={(e) => setForm({ ...form, default_wa_template: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono leading-relaxed"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </div>
      </form>

      {/* Change PIN */}
      {!auth.isDemo && (
        <form
          onSubmit={handlePinSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#9E7A34]" />
              Ubah PIN Admin
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              PIN baru akan di-hash ulang dengan PBKDF2-HMAC-SHA256 dan salt acak baru.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="password"
              required
              value={currentPin}
              onChange={(e) => setCurrentPin(e.target.value)}
              placeholder="PIN saat ini"
              className="min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="PIN baru (min. 6 karakter)"
              className="min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={pinBusy}
            className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-sm font-semibold text-[#0F172A] cursor-pointer disabled:opacity-60"
          >
            {pinBusy ? 'Memproses...' : 'Perbarui PIN'}
          </button>
        </form>
      )}

      {/* Sheet Schema Reference */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            Struktur 6 Tab Google Sheets
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Otomatis dibuat lewat menu <strong>Invitation Management → 1. Setup / Lengkapi 6 Tab Sheet</strong> di Apps Script.
          </p>
        </div>
        <div className="scroll-x-clean">
          <table className="w-full text-left text-xs min-w-[540px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-semibold">Nama Tab</th>
                <th className="py-2 font-semibold">Kolom</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SHEET_SCHEMA.map((s) => (
                <tr key={s.tab}>
                  <td className="py-2.5 pr-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                    {s.tab}
                  </td>
                  <td className="py-2.5 font-mono text-[11px] text-slate-600 leading-relaxed">
                    {s.cols}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* GitHub Pages Deployment Quick Guide */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Panduan Deploy GitHub Pages (Tanpa Vercel)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Workflow otomatis sudah disiapkan di <code>.github/workflows/deploy-pages.yml</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              const ok = await copyToClipboard(ghWorkflowCmd);
              if (ok) {
                setCopiedCmd(true);
                onNotify('Perintah git berhasil disalin.', 'success');
                setTimeout(() => setCopiedCmd(false), 1800);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer shrink-0"
          >
            {copiedCmd ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            Salin Git
          </button>
        </div>

        <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-600 leading-relaxed">
          <li>
            Buat Google Sheets baru, buka <strong>Extensions → Apps Script</strong>, tempel isi file lokal{' '}
            <code>apps-script/Code.gs</code>, jalankan fungsi <strong>setupSheets</strong>, atur PIN admin via menu{' '}
            <strong>Buat / Ganti PIN Admin (Properties)</strong> atau <strong>simpanPinAdminKeProperties</strong>, lalu{' '}
            <strong>Deploy → Web app</strong> (Execute as: <em>Me</em>, Who has access: <em>Anyone</em>).
          </li>
          <li>
            (Opsional) Deploy <code>cloudflare-worker/worker.js</code> untuk menyembunyikan URL Apps Script dan
            membatasi origin CORS ke domain GitHub Pages Anda.
          </li>
          <li>
            Di repository GitHub, buka <strong>Settings → Secrets and variables → Actions</strong> lalu tambahkan
            secret <code>VITE_GAS_API_URL</code> berisi URL Web App Apps Script / Cloudflare Worker.
          </li>
          <li>
            Buka <strong>Settings → Pages → Build and deployment</strong>: pilih <strong>Deploy from a branch</strong>,
            branch <code>main</code>, folder <code>/docs</code> lalu <strong>Save</strong> (atau pilih{' '}
            <strong>GitHub Actions</strong> bila ingin build otomatis).
          </li>
          <li>
            Buka di HP maupun laptop:{' '}
            <code>https://animwa.github.io/Dashboardundangan/</code> (bila belum pakai secret{' '}
            <code>VITE_GAS_API_URL</code>, cukup tempel URL <code>/exec</code> langsung di halaman login).
          </li>
        </ol>
      </section>
    </div>
  );
}
