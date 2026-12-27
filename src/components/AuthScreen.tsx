import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';
import type { AuthState } from '../types/ims';
import { imsApi, isValidEndpointUrl } from '../utils/apiClient';
import ThemeToggle from './ThemeToggle';

interface AuthScreenProps {
  initialApiUrl: string;
  initialMode: AuthState['mode'];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onAuthenticated: (auth: AuthState) => void;
  onApiUrlChange: (url: string) => void;
}

const SECRET_TAPS = 5;
const TAP_RESET_MS = 2500;

export default function AuthScreen({
  initialApiUrl,
  initialMode,
  theme,
  onToggleTheme,
  onAuthenticated,
  onApiUrlChange,
}: AuthScreenProps) {
  const [apiUrl, setApiUrl] = useState(initialApiUrl);
  const [draftUrl, setDraftUrl] = useState(initialApiUrl);
  const [showUrlModal, setShowUrlModal] = useState(false);
  const [mode, setMode] = useState<'needs_setup' | 'login'>(
    initialMode === 'needs_setup' ? 'needs_setup' : 'login'
  );
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setApiUrl(initialApiUrl);
    setDraftUrl(initialApiUrl);
  }, [initialApiUrl]);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current !== null) {
        window.clearTimeout(tapTimerRef.current);
      }
    };
  }, []);

  const handleLogoTap = () => {
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }
    tapCountRef.current += 1;
    if (tapCountRef.current >= SECRET_TAPS) {
      tapCountRef.current = 0;
      setDraftUrl(apiUrl);
      setError('');
      setShowUrlModal(true);
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, TAP_RESET_MS);
  };

  const handleSaveUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const clean = draftUrl.trim();
    if (!isValidEndpointUrl(clean)) {
      setError('URL tidak valid.');
      return;
    }
    setLoading(true);
    const res = await imsApi.checkSetupStatus(clean);
    setLoading(false);
    if (!res.ok || !res.data) {
      setError(res.message || 'Gagal terhubung.');
      return;
    }
    setApiUrl(clean);
    onApiUrlChange(clean);
    setMode(res.data.initialized ? 'login' : 'needs_setup');
    setShowUrlModal(false);
  };

  const handleSubmitPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanUrl = apiUrl.trim();
    if (!isValidEndpointUrl(cleanUrl)) {
      setError('Koneksi belum diatur.');
      return;
    }

    const cleanPin = pin.trim();
    if (!cleanPin) {
      setError('Masukkan PIN.');
      return;
    }

    if (mode === 'needs_setup') {
      if (cleanPin.length < 6) {
        setError('Minimal 6 karakter.');
        return;
      }
      if (cleanPin !== pinConfirm.trim()) {
        setError('PIN tidak sama.');
        return;
      }
      setLoading(true);
      const res = await imsApi.setupFirstAdmin(cleanUrl, 'Admin', cleanPin);
      setLoading(false);
      if (!res.ok || !res.data) {
        setError(res.message || 'Gagal menyimpan PIN.');
        return;
      }
      onAuthenticated({
        mode: 'authenticated',
        adminName: res.data.adminName,
        sessionToken: res.data.sessionToken,
        expiresAt: res.data.expiresAt,
        isDemo: false,
        apiUrl: cleanUrl,
      });
      return;
    }

    setLoading(true);
    const res = await imsApi.login(cleanUrl, cleanPin);
    setLoading(false);
    if (!res.ok || !res.data) {
      if (res.code === 'NEEDS_SETUP') {
        setMode('needs_setup');
      }
      setError(res.message || 'PIN salah.');
      return;
    }

    onAuthenticated({
      mode: 'authenticated',
      adminName: res.data.adminName,
      sessionToken: res.data.sessionToken,
      expiresAt: res.data.expiresAt,
      isDemo: false,
      apiUrl: cleanUrl,
    });
  };

  return (
    <div className="min-h-[100svh] bg-[var(--bg-canvas)] text-[var(--text-main)] flex items-center justify-center px-5 py-8 relative transition-colors duration-200">
      <div className="fixed top-4 right-4 z-10">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>

      <div className="w-full max-w-[320px] flex flex-col items-center">
        <button
          type="button"
          onClick={handleLogoTap}
          aria-label="Logo"
          className="mb-7 rounded-2xl focus-visible:outline-none select-none cursor-default"
        >
          <img
            src="./icon.svg"
            alt=""
            draggable={false}
            className="w-16 h-16 rounded-2xl shadow-md pointer-events-none"
          />
        </button>

        {showUrlModal ? (
          <form
            onSubmit={handleSaveUrl}
            className="w-full rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-line)] p-5 space-y-3 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-main)] tracking-wide">
                URL
              </span>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setShowUrlModal(false);
                }}
                aria-label="Tutup"
                className="p-1 text-[var(--text-subtle)] hover:text-[var(--text-main)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="url"
              required
              autoFocus
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="https://.../exec"
              aria-label="URL"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-xs font-mono text-[var(--text-main)] placeholder:text-[var(--text-subtle)]"
            />
            {error && (
              <p role="alert" className="text-xs text-red-500 text-center">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] rounded-xl bg-[#C5A059] hover:bg-[#B89146] text-[#0F172A] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? '...' : 'Simpan'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmitPin} className="w-full space-y-3">
            <input
              type="password"
              inputMode="text"
              autoComplete="current-password"
              required
              autoFocus
              maxLength={32}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="PIN"
              aria-label="PIN"
              className="w-full min-h-[48px] px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-center text-base font-mono tracking-[0.25em] text-[var(--text-main)] placeholder:text-[var(--text-subtle)] placeholder:tracking-[0.2em] shadow-xs"
            />

            {mode === 'needs_setup' && (
              <input
                type="password"
                inputMode="text"
                autoComplete="new-password"
                required
                maxLength={32}
                value={pinConfirm}
                onChange={(e) => setPinConfirm(e.target.value)}
                placeholder="Ulangi PIN"
                aria-label="Ulangi PIN"
                className="w-full min-h-[48px] px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-center text-base font-mono tracking-[0.2em] text-[var(--text-main)] placeholder:text-[var(--text-subtle)] placeholder:tracking-normal shadow-xs"
              />
            )}

            {error && (
              <p role="alert" className="text-xs text-red-500 text-center pt-0.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-xl bg-[#C5A059] hover:bg-[#B89146] active:scale-[0.99] text-[#0F172A] text-sm font-semibold transition cursor-pointer disabled:opacity-60 shadow-xs"
            >
              {loading ? '...' : 'Masuk'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
