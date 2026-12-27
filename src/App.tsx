import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
} from 'lucide-react';
import AuthScreen from './components/AuthScreen';
import OfflineIndicator from './components/OfflineIndicator';
import ThemeToggle from './components/ThemeToggle';
import { DashboardSkeleton } from './components/ui/Primitives';
import { useTheme } from './hooks/useTheme';
import type {
  AppSettings,
  AuthState,
  BootstrapData,
  Guest,
  GuestStatus,
  MainView,
  MessageTemplate,
  Project,
  SendLog,
} from './types/ims';
import { getSavedApiUrl, imsApi, saveApiUrl } from './utils/apiClient';
import { computeGlobalStats, generateId, normalizePhone } from './utils/imsHelpers';

const ActivityView = lazy(() => import('./components/ActivityView'));
const DashboardView = lazy(() => import('./components/DashboardView'));
const ProjectDetailView = lazy(() => import('./components/ProjectDetailView'));
const ProjectsView = lazy(() => import('./components/ProjectsView'));
const ProjectFormModal = lazy(() =>
  import('./components/ProjectsView').then((m) => ({ default: m.ProjectFormModal }))
);
const SettingsView = lazy(() => import('./components/SettingsView'));

const NAV_ITEMS: Array<{ id: MainView; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Proyek', icon: FolderKanban },
  { id: 'activity', label: 'Aktivitas', icon: Activity },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
];

export default function App() {
  const [savedApiUrl, setSavedApiUrl] = useState<string>(() => getSavedApiUrl());
  const { theme, toggleTheme } = useTheme();

  const [auth, setAuth] = useState<AuthState>(() => ({
    mode: savedApiUrl ? 'checking' : 'login',
    adminName: '',
    sessionToken: '',
    expiresAt: '',
    isDemo: false,
    apiUrl: savedApiUrl,
  }));

  const [data, setData] = useState<BootstrapData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [view, setView] = useState<MainView>('dashboard');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    tone: 'default' | 'success' | 'error';
  } | null>(null);

  const notify = useCallback(
    (message: string, tone: 'default' | 'success' | 'error' = 'default') => {
      setToast({ message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3200);
    },
    []
  );

  // Check initial backend setup status if a backend URL is saved or configured
  useEffect(() => {
    if (!savedApiUrl) return;
    let active = true;
    imsApi.checkSetupStatus(savedApiUrl).then((res) => {
      if (!active) return;
      if (!res.ok || !res.data) {
        setAuth((prev) => ({ ...prev, mode: 'login' }));
        return;
      }
      setAuth((prev) => ({
        ...prev,
        mode: res.data!.initialized ? 'login' : 'needs_setup',
      }));
    });
    return () => {
      active = false;
    };
  }, [savedApiUrl]);

  const loadBootstrap = useCallback(
    async (sessionAuth: AuthState) => {
      if (sessionAuth.isDemo) return;
      setLoadingData(true);
      const res = await imsApi.bootstrap(sessionAuth.apiUrl, sessionAuth.sessionToken);
      setLoadingData(false);
      if (!res.ok || !res.data) {
        if (res.code === 'UNAUTHORIZED' || res.code === 'SESSION_EXPIRED') {
          notify(res.message || 'Sesi berakhir. Silakan login ulang.', 'error');
          setAuth((prev) => ({ ...prev, mode: 'login', sessionToken: '' }));
          return;
        }
        notify(res.message || 'Gagal memuat data dari Google Sheets.', 'error');
        return;
      }
      setData(res.data);
    },
    [notify]
  );

  const handleAuthenticated = (nextAuth: AuthState) => {
    saveApiUrl(nextAuth.apiUrl);
    setSavedApiUrl(nextAuth.apiUrl);
    setAuth(nextAuth);
    setView('dashboard');
    setActiveProjectId(null);
    void loadBootstrap(nextAuth);
  };

  const handleApiUrlChange = (url: string) => {
    const clean = url.trim();
    saveApiUrl(clean);
    setSavedApiUrl(clean);
    setAuth((prev) => ({ ...prev, apiUrl: clean }));
  };

  const handleLogout = async () => {
    if (!auth.isDemo && auth.sessionToken && auth.apiUrl) {
      await imsApi.logout(auth.apiUrl, auth.sessionToken);
    }
    const keptUrl = getSavedApiUrl() || auth.apiUrl;
    setAuth({
      mode: 'login',
      adminName: '',
      sessionToken: '',
      expiresAt: '',
      isDemo: false,
      apiUrl: keptUrl,
    });
    setData(null);
    setActiveProjectId(null);
  };

  const appendLocalLog = (
    prev: BootstrapData,
    log: Omit<SendLog, 'log_id' | 'created_at' | 'actor'>
  ): SendLog[] => {
    const entry: SendLog = {
      ...log,
      log_id: generateId('log'),
      actor: auth.adminName || 'Admin',
      created_at: new Date().toISOString(),
    };
    return [entry, ...prev.logs];
  };

  // CRUD handlers
  const handleSaveProject = async (project: Project, isNew: boolean) => {
    if (!data) return;
    if (auth.isDemo) {
      setData((prev) => {
        if (!prev) return prev;
        const projects = isNew
          ? [project, ...prev.projects]
          : prev.projects.map((p) => (p.project_id === project.project_id ? project : p));
        return {
          ...prev,
          projects,
          logs: appendLocalLog(prev, {
            project_id: project.project_id,
            guest_id: '',
            guest_name: project.project_name,
            action: isNew ? 'PROJECT_CREATED' : 'PROJECT_UPDATED',
            channel: 'SYSTEM',
            note: isNew ? 'Proyek baru dibuat.' : 'Data proyek diperbarui.',
          }),
        };
      });
      notify(isNew ? 'Proyek berhasil ditambahkan.' : 'Proyek berhasil diperbarui.', 'success');
      return;
    }

    const res = await imsApi.saveProject(auth.apiUrl, auth.sessionToken, project, isNew);
    if (!res.ok || !res.data) {
      notify(res.message || 'Gagal menyimpan proyek.', 'error');
      return;
    }
    const saved = res.data.project;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        projects: isNew
          ? [saved, ...prev.projects]
          : prev.projects.map((p) => (p.project_id === saved.project_id ? saved : p)),
        logs: res.data?.log ? [res.data.log, ...prev.logs] : prev.logs,
      };
    });
    notify(isNew ? 'Proyek disimpan ke Google Sheets.' : 'Proyek diperbarui.', 'success');
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!data) return;
    if (!auth.isDemo) {
      const res = await imsApi.deleteProject(auth.apiUrl, auth.sessionToken, projectId);
      if (!res.ok) {
        notify(res.message || 'Gagal menghapus proyek.', 'error');
        return;
      }
    }
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        projects: prev.projects.filter((p) => p.project_id !== projectId),
        guests: prev.guests.filter((g) => g.project_id !== projectId),
      };
    });
    if (activeProjectId === projectId) setActiveProjectId(null);
    notify('Proyek beserta daftar tamunya dihapus.', 'success');
  };

  const handleDuplicateProject = async (projectId: string) => {
    if (!data) return;
    if (auth.isDemo) {
      const src = data.projects.find((p) => p.project_id === projectId);
      if (!src) return;
      const now = new Date().toISOString();
      const copy: Project = {
        ...src,
        project_id: generateId('prj'),
        project_name: `${src.project_name} (Salinan)`,
        status: 'DRAFT',
        created_at: now,
        updated_at: now,
      };
      setData((prev) =>
        prev
          ? {
              ...prev,
              projects: [copy, ...prev.projects],
              logs: appendLocalLog(prev, {
                project_id: copy.project_id,
                guest_id: '',
                guest_name: copy.project_name,
                action: 'PROJECT_DUPLICATED',
                channel: 'SYSTEM',
                note: `Diduplikasi dari ${src.project_name}`,
              }),
            }
          : prev
      );
      notify('Proyek berhasil diduplikasi.', 'success');
      return;
    }

    const res = await imsApi.duplicateProject(auth.apiUrl, auth.sessionToken, projectId);
    if (!res.ok || !res.data) {
      notify(res.message || 'Gagal menduplikasi proyek.', 'error');
      return;
    }
    setData((prev) =>
      prev
        ? {
            ...prev,
            projects: [res.data!.project, ...prev.projects],
            logs: res.data!.log ? [res.data!.log, ...prev.logs] : prev.logs,
          }
        : prev
    );
    notify('Proyek berhasil diduplikasi.', 'success');
  };

  const handleSaveGuest = async (guest: Guest, isNew: boolean) => {
    if (!data) return;
    if (auth.isDemo) {
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          guests: isNew
            ? [guest, ...prev.guests]
            : prev.guests.map((g) => (g.guest_id === guest.guest_id ? guest : g)),
          logs: appendLocalLog(prev, {
            project_id: guest.project_id,
            guest_id: guest.guest_id,
            guest_name: guest.name,
            action: isNew ? 'GUEST_CREATED' : 'GUEST_UPDATED',
            channel: 'MANUAL',
            note: isNew ? 'Tamu ditambahkan.' : 'Data tamu diperbarui.',
          }),
        };
      });
      notify(isNew ? 'Tamu ditambahkan.' : 'Data tamu diperbarui.', 'success');
      return;
    }

    const res = await imsApi.saveGuest(auth.apiUrl, auth.sessionToken, guest, isNew);
    if (!res.ok || !res.data) {
      notify(res.message || 'Gagal menyimpan tamu.', 'error');
      return;
    }
    const saved = res.data.guest;
    setData((prev) =>
      prev
        ? {
            ...prev,
            guests: isNew
              ? [saved, ...prev.guests]
              : prev.guests.map((g) => (g.guest_id === saved.guest_id ? saved : g)),
            logs: res.data?.log ? [res.data.log, ...prev.logs] : prev.logs,
          }
        : prev
    );
    notify(isNew ? 'Tamu disimpan ke Google Sheets.' : 'Data tamu diperbarui.', 'success');
  };

  const handleSyncGuestsFromSheet = async (projectId: string) => {
    if (!data) return;
    if (auth.isDemo) {
      notify(
        'Hubungkan backend Google Apps Script terlebih dahulu untuk menarik tamu asli dari Spreadsheet tujuan.',
        'default'
      );
      return;
    }
    const res = await imsApi.syncGuestsFromSheet(auth.apiUrl, auth.sessionToken, projectId);
    if (!res.ok || !res.data) {
      notify(res.message || 'Gagal mengambil daftar tamu dari Spreadsheet tujuan.', 'error');
      return;
    }
    setData((prev) => {
      if (!prev) return prev;
      const otherGuests = prev.guests.filter((g) => g.project_id !== projectId);
      return {
        ...prev,
        guests: [...res.data!.guests, ...otherGuests],
        logs: res.data!.log ? [res.data!.log, ...prev.logs] : prev.logs,
      };
    });
    notify(
      res.message ||
        `Sinkronisasi selesai: ${res.data.imported} tamu baru, ${res.data.skipped} sudah ada.`,
      'success'
    );
  };

  const handleBulkCreateGuests = async (projectId: string, newGuests: Guest[]) => {
    if (!data) return;
    if (!auth.isDemo) {
      const res = await imsApi.bulkCreateGuests(
        auth.apiUrl,
        auth.sessionToken,
        projectId,
        newGuests
      );
      if (!res.ok) {
        notify(res.message || 'Gagal mengimpor daftar tamu.', 'error');
        return;
      }
      await loadBootstrap(auth);
      notify(`${newGuests.length} tamu berhasil diimpor ke Google Sheets.`, 'success');
      return;
    }
    setData((prev) =>
      prev
        ? {
            ...prev,
            guests: [...newGuests, ...prev.guests],
            logs: appendLocalLog(prev, {
              project_id: projectId,
              guest_id: '',
              guest_name: `${newGuests.length} tamu`,
              action: 'GUEST_IMPORTED',
              channel: 'SYSTEM',
              note: `Berhasil mengimpor ${newGuests.length} tamu dari file.`,
            }),
          }
        : prev
    );
    notify(`${newGuests.length} tamu berhasil diimpor.`, 'success');
  };

  const handleDeleteGuest = async (guestId: string) => {
    if (!data) return;
    if (!auth.isDemo) {
      const res = await imsApi.deleteGuest(auth.apiUrl, auth.sessionToken, guestId);
      if (!res.ok) {
        notify(res.message || 'Gagal menghapus tamu.', 'error');
        return;
      }
    }
    setData((prev) =>
      prev ? { ...prev, guests: prev.guests.filter((g) => g.guest_id !== guestId) } : prev
    );
    notify('Tamu dihapus.', 'success');
  };

  const handleUpdateGuestStatus = async (
    guestId: string,
    status: GuestStatus,
    channel: 'WHATSAPP' | 'MANUAL' | 'SYSTEM',
    note = ''
  ) => {
    if (!data) return;
    const now = new Date().toISOString();
    const actionMap: Record<GuestStatus, SendLog['action']> = {
      WA_OPENED: 'WA_OPENED',
      SENT_CONFIRMED: 'SENT_CONFIRMED',
      FAILED: 'MARKED_FAILED',
      PENDING: 'RESET_PENDING',
    };

    if (auth.isDemo) {
      setData((prev) => {
        if (!prev) return prev;
        let target: Guest | undefined;
        const guests = prev.guests.map((g) => {
          if (g.guest_id !== guestId) return g;
          const updated: Guest = {
            ...g,
            phone_normalized: g.phone_normalized || normalizePhone(g.phone),
            wa_open_count: status === 'WA_OPENED' ? g.wa_open_count + 1 : g.wa_open_count,
            last_wa_opened_at: status === 'WA_OPENED' ? now : g.last_wa_opened_at,
            sent_confirmed_at: status === 'SENT_CONFIRMED' ? now : g.sent_confirmed_at,
            status:
              status === 'WA_OPENED' && g.status === 'SENT_CONFIRMED' ? 'SENT_CONFIRMED' : status,
            updated_at: now,
          };
          target = updated;
          return updated;
        });
        return {
          ...prev,
          guests,
          logs: target
            ? appendLocalLog(prev, {
                project_id: target.project_id,
                guest_id: target.guest_id,
                guest_name: target.name,
                action: actionMap[status],
                channel,
                note,
              })
            : prev.logs,
        };
      });
      notify(
        status === 'WA_OPENED'
          ? 'WhatsApp dibuka (status: WA Dibuka).'
          : status === 'SENT_CONFIRMED'
          ? 'Pengiriman dikonfirmasi.'
          : 'Status tamu diperbarui.',
        status === 'SENT_CONFIRMED' ? 'success' : 'default'
      );
      return;
    }

    const res = await imsApi.updateGuestStatus(auth.apiUrl, auth.sessionToken, {
      guest_id: guestId,
      status,
      channel,
      note,
    });
    if (!res.ok || !res.data) {
      notify(res.message || 'Gagal memperbarui status tamu.', 'error');
      return;
    }
    const updated = res.data.guest;
    setData((prev) =>
      prev
        ? {
            ...prev,
            guests: prev.guests.map((g) => (g.guest_id === updated.guest_id ? updated : g)),
            logs: res.data?.log ? [res.data.log, ...prev.logs] : prev.logs,
          }
        : prev
    );
    notify(
      status === 'WA_OPENED'
        ? 'WhatsApp dibuka (status: WA Dibuka).'
        : status === 'SENT_CONFIRMED'
        ? 'Pengiriman dikonfirmasi di Google Sheets.'
        : 'Status tamu diperbarui.',
      status === 'SENT_CONFIRMED' ? 'success' : 'default'
    );
  };

  const handleBulkUpdateGuestStatus = async (
    guestIds: string[],
    status: GuestStatus,
    note = ''
  ) => {
    if (!data || guestIds.length === 0) return;
    if (!auth.isDemo) {
      const res = await imsApi.bulkUpdateGuestStatus(auth.apiUrl, auth.sessionToken, {
        guest_ids: guestIds,
        status,
        note,
      });
      if (!res.ok) {
        notify(res.message || 'Gagal memperbarui status massal.', 'error');
        return;
      }
      await loadBootstrap(auth);
      notify(`${guestIds.length} tamu diperbarui.`, 'success');
      return;
    }

    const idSet = new Set(guestIds);
    const now = new Date().toISOString();
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        guests: prev.guests.map((g) =>
          idSet.has(g.guest_id)
            ? {
                ...g,
                status,
                sent_confirmed_at: status === 'SENT_CONFIRMED' ? now : g.sent_confirmed_at,
                updated_at: now,
              }
            : g
        ),
        logs: appendLocalLog(prev, {
          project_id: activeProjectId || '',
          guest_id: '',
          guest_name: `${guestIds.length} tamu`,
          action: status === 'SENT_CONFIRMED' ? 'SENT_CONFIRMED' : 'WA_OPENED',
          channel: 'MANUAL',
          note,
        }),
      };
    });
    notify(`${guestIds.length} tamu ditandai terkonfirmasi.`, 'success');
  };

  const handleSaveTemplate = async (template: MessageTemplate) => {
    if (!data) return;
    if (!auth.isDemo) {
      const res = await imsApi.saveTemplate(auth.apiUrl, auth.sessionToken, template);
      if (!res.ok) {
        notify(res.message || 'Gagal menyimpan template.', 'error');
        return;
      }
    }
    setData((prev) =>
      prev ? { ...prev, templates: [template, ...prev.templates] } : prev
    );
    notify('Template disimpan ke pustaka.', 'success');
  };

  const handleSaveSettings = async (settings: AppSettings) => {
    if (!data) return;
    if (!auth.isDemo) {
      const res = await imsApi.saveSettings(auth.apiUrl, auth.sessionToken, settings);
      if (!res.ok) {
        notify(res.message || 'Gagal menyimpan pengaturan.', 'error');
        return;
      }
    }
    setData((prev) => (prev ? { ...prev, settings } : prev));
    notify('Pengaturan global disimpan.', 'success');
  };

  const handleChangePin = async (currentPin: string, newPin: string): Promise<boolean> => {
    if (auth.isDemo) return false;
    const res = await imsApi.changePin(auth.apiUrl, auth.sessionToken, currentPin, newPin);
    notify(res.message || (res.ok ? 'PIN diperbarui.' : 'Gagal mengubah PIN.'), res.ok ? 'success' : 'error');
    return res.ok;
  };

  const globalStats = useMemo(
    () =>
      data
        ? computeGlobalStats(data.projects, data.guests)
        : {
            totalProjects: 0,
            totalCustomers: 0,
            totalGuests: 0,
            totalConfirmed: 0,
            totalUnsent: 0,
            totalWaOpened: 0,
            totalPending: 0,
            totalFailed: 0,
            progress: 0,
          },
    [data]
  );

  const activeProject = activeProjectId
    ? data?.projects.find((p) => p.project_id === activeProjectId) || null
    : null;

  if (auth.mode === 'checking') {
    return (
      <div className="min-h-[100svh] bg-[var(--bg-canvas)] flex flex-col items-center justify-center px-5">
        <button
          type="button"
          onClick={() => setAuth((prev) => ({ ...prev, mode: 'login' }))}
          aria-label="Masuk"
          className="cursor-pointer focus-visible:outline-none"
        >
          <img
            src="./icon.svg"
            alt=""
            className="w-16 h-16 rounded-2xl animate-pulse"
          />
        </button>
      </div>
    );
  }

  if (auth.mode !== 'authenticated') {
    return (
      <>
        <AuthScreen
          initialApiUrl={auth.apiUrl}
          initialMode={auth.mode}
          theme={theme}
          onToggleTheme={toggleTheme}
          onAuthenticated={handleAuthenticated}
          onApiUrlChange={handleApiUrlChange}
        />
        <OfflineIndicator />
      </>
    );
  }

  const pageTitle = activeProject
    ? activeProject.project_name
    : view === 'dashboard'
    ? 'Dashboard Utama'
    : view === 'projects'
    ? 'Daftar Proyek'
    : view === 'activity'
    ? 'Riwayat Aktivitas'
    : 'Pengaturan & Panduan';

  const breadcrumb = activeProject
    ? `Proyek / ${activeProject.project_name}`
    : `Invitation Management / ${pageTitle}`;

  return (
    <div className="min-h-[100svh] bg-[#F4F6F9] text-[#0F172A] flex">
      {/* Desktop Navy Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[248px] lg:fixed lg:inset-y-0 lg:left-0 bg-[#0F172A] text-white border-r border-slate-800 z-30">
        <div className="px-5 py-5 flex items-center gap-3 border-b border-slate-800/80">
          <img src="./icon.svg" alt="InviteDesk" className="w-9 h-9 rounded-lg shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {data?.settings.business_name || 'Invitation System'}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {auth.isDemo ? 'Pratinjau Lokal' : auth.adminName}
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeProject ? item.id === 'projects' : view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setView(item.id);
                  setActiveProjectId(null);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#1E293B] text-[#E4C680]'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-2">
          <ThemeToggle theme={theme} onToggle={toggleTheme} variant="sidebar" />
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{auth.isDemo ? 'Keluar Pratinjau' : 'Keluar Admin'}</span>
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[248px]">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-[56px] lg:h-[64px] bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 lg:px-7 flex items-center justify-between gap-4 pt-safe">
          <div className="flex items-center gap-3 min-w-0">
            <img src="./icon.svg" alt="" className="w-7 h-7 rounded-md shrink-0 lg:hidden" />
            <div className="min-w-0">
              <p className="hidden lg:block text-[11px] text-slate-500 truncate">{breadcrumb}</p>
              <h1 className="text-sm lg:text-base font-semibold text-[#0F172A] truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="lg:hidden">
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
            </div>
            {!auth.isDemo && (
              <button
                type="button"
                onClick={() => void loadBootstrap(auth)}
                title="Muat ulang dari Google Sheets"
                aria-label="Muat ulang data"
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
              </button>
            )}
            {!activeProject && (
              <button
                type="button"
                onClick={() => setShowQuickCreate(true)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Proyek Baru</span>
              </button>
            )}
          </div>
        </header>

        {/* Demo mode subtle bar */}
        {auth.isDemo && (
          <div className="bg-[#FBF7EE] border-b border-[#C5A059]/40 px-4 lg:px-7 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B501E]">
            <span>
              <strong>Mode Pratinjau Lokal:</strong> data di bawah ini adalah contoh di memori
              browser.
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="font-semibold underline hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
            >
              Hubungkan Google Sheets
            </button>
          </div>
        )}

        {/* Viewport body */}
        <main className="flex-1 p-4 lg:p-7 pb-24 lg:pb-10 max-w-[1440px] w-full mx-auto">
          <Suspense fallback={<DashboardSkeleton />}>
            {!data || loadingData ? (
              <DashboardSkeleton />
            ) : activeProject ? (
              <ProjectDetailView
                project={activeProject}
                guests={data.guests}
                templates={data.templates}
                logs={data.logs}
                onBack={() => setActiveProjectId(null)}
                onSaveProject={handleSaveProject}
                onDeleteProject={handleDeleteProject}
                onDuplicateProject={handleDuplicateProject}
                onSaveGuest={handleSaveGuest}
                onBulkCreateGuests={handleBulkCreateGuests}
                onDeleteGuest={handleDeleteGuest}
                onUpdateGuestStatus={handleUpdateGuestStatus}
                onBulkUpdateGuestStatus={handleBulkUpdateGuestStatus}
                onSaveTemplate={handleSaveTemplate}
                onSyncGuestsFromSheet={handleSyncGuestsFromSheet}
                onNotify={notify}
              />
            ) : view === 'dashboard' ? (
              <DashboardView
                projects={data.projects}
                guests={data.guests}
                logs={data.logs}
                globalStats={globalStats}
                onOpenProject={(id) => {
                  setActiveProjectId(id);
                  setView('projects');
                }}
                onCreateProject={() => setShowQuickCreate(true)}
                onGoToProjects={() => setView('projects')}
                onGoToActivity={() => setView('activity')}
              />
            ) : view === 'projects' ? (
              <ProjectsView
                projects={data.projects}
                guests={data.guests}
                defaultWaTemplate={data.settings.default_wa_template}
                onOpenProject={(id) => setActiveProjectId(id)}
                onSaveProject={handleSaveProject}
                onDeleteProject={handleDeleteProject}
                onDuplicateProject={handleDuplicateProject}
              />
            ) : view === 'activity' ? (
              <ActivityView
                logs={data.logs}
                projects={data.projects}
                onOpenProject={(id) => {
                  setActiveProjectId(id);
                  setView('projects');
                }}
              />
            ) : (
              <SettingsView
                settings={data.settings}
                auth={auth}
                onSaveSettings={handleSaveSettings}
                onChangePin={handleChangePin}
                onNotify={notify}
                onSwitchToLive={handleLogout}
              />
            )}
          </Suspense>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah seluler"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-[64px] bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 pb-safe"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeProject ? item.id === 'projects' : view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setView(item.id);
                setActiveProjectId(null);
              }}
              className={`flex flex-col items-center justify-center gap-1 min-h-[48px] text-[10px] font-semibold transition-colors cursor-pointer ${
                active ? 'text-[#0F172A]' : 'text-slate-500'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-[#9E7A34]' : ''}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Quick Create Project Modal */}
      {showQuickCreate && data && (
        <Suspense fallback={null}>
          <ProjectFormModal
            project={null}
            isNew
            defaultWaTemplate={data.settings.default_wa_template}
            onClose={() => setShowQuickCreate(false)}
            onSubmit={async (proj) => {
              await handleSaveProject(proj, true);
              setShowQuickCreate(false);
              setActiveProjectId(proj.project_id);
              setView('projects');
            }}
          />
        </Suspense>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 px-4 py-2.5 rounded-lg text-xs font-semibold shadow-lg border ${
            toast.tone === 'success'
              ? 'bg-emerald-800 text-white border-emerald-700'
              : toast.tone === 'error'
              ? 'bg-red-800 text-white border-red-700'
              : 'bg-[#0F172A] text-white border-[#C5A059]/40'
          }`}
        >
          {toast.message}
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
