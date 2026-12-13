import {
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Moon,
  RefreshCw,
  RotateCcw,
  Sun,
  XCircle,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useCallback, useEffect, useState} from 'react';
import {MptApiError, pingBackend} from '../lib/api';
import {UI_LANGUAGES, UiLanguage} from '../lib/i18n';
import {usePreferences} from '../lib/preferences';
import {DEFAULT_SETTINGS, loadSettings, saveSettings} from '../lib/settings';
import {BackendConnectionStatus, MptSettings} from '../types/mpt';

interface SettingsPageProps {
  onConnectionChange?: (status: BackendConnectionStatus) => void;
}

type ConnectionState =
  | {status: 'checking'}
  | {status: 'connected'; latencyMs: number; body: string}
  | {status: 'disconnected'; message: string};

export function SettingsPage({onConnectionChange}: SettingsPageProps) {
  const {theme, setTheme, language, setLanguage, t} = usePreferences();
  const initial = loadSettings();
  const [baseUrl, setBaseUrl] = useState(initial.baseUrl);
  const [apiKey, setApiKey] = useState(initial.apiKey);
  const [useProxy, setUseProxy] = useState(initial.useProxy);
  const [showKey, setShowKey] = useState(false);

  const [savedNotice, setSavedNotice] = useState(false);
  const [connection, setConnection] = useState<ConnectionState>({
    status: 'checking',
  });

  const checkConnection = useCallback(
    async (targetSettings: MptSettings, signal?: AbortSignal) => {
      setConnection({status: 'checking'});
      onConnectionChange?.({status: 'checking'});
      try {
        const res = await pingBackend(targetSettings, signal);
        setConnection({
          status: 'connected',
          latencyMs: res.latencyMs,
          body: res.body,
        });
        onConnectionChange?.({
          status: 'connected',
          latencyMs: res.latencyMs,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof MptApiError || err instanceof Error
            ? err.message
            : 'Unable to connect to backend.';
        setConnection({status: 'disconnected', message});
        onConnectionChange?.({status: 'offline', message});
      }
    },
    [onConnectionChange],
  );

  useEffect(() => {
    const controller = new AbortController();
    checkConnection(loadSettings(), controller.signal);
    return () => controller.abort();
  }, [checkConnection]);

  const currentDraftSettings = (): MptSettings => ({
    baseUrl: baseUrl.trim().replace(/\/+$/, '') || DEFAULT_SETTINGS.baseUrl,
    apiKey: apiKey.trim(),
    useProxy,
  });

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const saved = saveSettings(currentDraftSettings());
    setBaseUrl(saved.baseUrl);
    setApiKey(saved.apiKey);
    setUseProxy(saved.useProxy);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
    checkConnection(saved);
  };

  const handleReset = () => {
    const saved = saveSettings({...DEFAULT_SETTINGS});
    setBaseUrl(saved.baseUrl);
    setApiKey(saved.apiKey);
    setUseProxy(saved.useProxy);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
    checkConnection(saved);
  };

  return (
    <div className="space-y-5 sm:space-y-7">
      <header className="border-b border-[#2E2E2E] pb-4 sm:pb-5">
        <p className="font-mono text-xs tracking-[0.03em] text-[#A3A3A3] mb-1 sm:mb-1.5">
          {t.settings.eyebrow}
        </p>
        <h1 className="text-xl sm:text-3xl font-semibold tracking-wide text-[#E5E5E5] flex items-center gap-2.5">
          <img
            src="/assets/aistudio/1486564402-settings_81520_24e202a0.png"
            alt=""
            aria-hidden="true"
            className="w-5 h-5 sm:w-7 sm:h-7 object-contain shrink-0"
          />
          <span>{t.settings.title}</span>
        </h1>
        <p className="hidden sm:block mt-1.5 text-sm leading-relaxed text-[#A3A3A3]">
          {t.settings.subtitle}
        </p>
      </header>

      {/* Appearance & Language Panel */}
      <section
        aria-label={t.settings.appearanceTitle}
        className="surface-3d surface-3d-hover rounded-xl p-4 sm:p-6 space-y-4 sm:space-y-5"
      >
        <div>
          <h2 className="font-mono text-xs sm:text-sm tracking-[0.02em] text-[#E5E5E5]">
            {t.settings.appearanceTitle}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#737373]">
            {t.settings.appearanceDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 pt-1">
          <div className="space-y-2">
            <span className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]">
              {t.settings.themeLabel}
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1.5 surface-recessed rounded-lg">
              {(
                [
                  {id: 'dark', label: t.settings.darkMode, Icon: Moon},
                  {id: 'light', label: t.settings.lightMode, Icon: Sun},
                ] as const
              ).map(({id: modeId, label, Icon}) => {
                const active = theme === modeId;
                return (
                  <button
                    key={modeId}
                    type="button"
                    onClick={() => setTheme(modeId)}
                    className={`relative h-9 sm:h-10 px-3 rounded-md font-mono text-xs tracking-[0.02em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.97] ${
                      active
                        ? 'text-[#E5E5E5]'
                        : 'text-[#A3A3A3] hover:text-[#E5E5E5]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="settings-theme-active"
                        transition={{type: 'spring', stiffness: 460, damping: 34}}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-md bg-[#242424] border border-[#7F1D1D]"
                      />
                    )}
                    <Icon className="relative z-10 w-3.5 h-3.5 text-[#9E3636] shrink-0" />
                    <span className="relative z-10 truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="ui_language_select"
              className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
            >
              {t.settings.languageLabel}
            </label>
            <div className="relative">
              <Globe className="pointer-events-none w-3.5 h-3.5 text-[#A3A3A3] absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                id="ui_language_select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as UiLanguage)}
                className="w-full appearance-none h-10 sm:h-11 pl-9 pr-9 text-xs sm:text-sm font-mono tracking-[0.04em] surface-recessed rounded-lg text-[#E5E5E5] focus:border-[#882424] focus:outline-none cursor-pointer"
              >
                {UI_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeLabel} ({lang.shortLabel})
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none w-4 h-4 text-[#737373] absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>
      </section>

      {/* Connection Status Panel */}
      <section
        aria-label="Connection Status"
        className="surface-3d surface-3d-hover rounded-xl p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3.5 sm:gap-4"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={connection.status}
            initial={{opacity: 0, y: 4}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -4}}
            transition={{duration: 0.16, ease: [0.16, 1, 0.3, 1]}}
            className="flex items-start gap-3 sm:gap-3.5 min-w-0"
          >
            {connection.status === 'checking' && (
              <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#A3A3A3] animate-spin shrink-0 mt-0.5" />
            )}
            {connection.status === 'connected' && (
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#22C55E] shrink-0 mt-0.5" />
            )}
            {connection.status === 'disconnected' && (
              <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-[#B94A4A] shrink-0 mt-0.5" />
            )}

            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 font-mono text-xs sm:text-[13px] tracking-[0.02em]">
                <span className="text-[#A3A3A3]">{t.settings.statusLabel}</span>
                {connection.status === 'checking' && (
                  <span className="text-[#E5E5E5]">{t.settings.pinging}</span>
                )}
                {connection.status === 'connected' && (
                  <span className="text-[#22C55E]">
                    {t.settings.connected} ({connection.body})
                  </span>
                )}
                {connection.status === 'disconnected' && (
                  <span className="text-[#B94A4A]">{t.settings.disconnected}</span>
                )}
              </div>

              {connection.status === 'connected' && (
                <p className="font-mono text-xs tabular-nums text-[#A3A3A3] break-all">
                  GET {useProxy ? '/mpt/ping' : `${baseUrl}/ping`} ·{' '}
                  {connection.latencyMs} ms
                </p>
              )}
              {connection.status === 'disconnected' && (
                <p className="text-xs sm:text-sm leading-relaxed text-[#D4D4D4] break-words">
                  {connection.message}
                </p>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          disabled={connection.status === 'checking'}
          onClick={() => checkConnection(currentDraftSettings())}
          className="group btn-tactile w-full sm:w-auto min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-mono text-xs tracking-[0.02em] text-[#E5E5E5] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 transition-transform duration-300 ${
              connection.status === 'checking'
                ? 'animate-spin'
                : 'group-hover:rotate-90'
            }`}
          />
          {t.settings.testConnection}
        </button>
      </section>

      {/* Configuration Form */}
      <form
        onSubmit={handleSave}
        className="surface-3d rounded-xl overflow-hidden"
      >
        <div className="p-4 sm:p-7 space-y-4 sm:space-y-6">
          {/* Base URL */}
          <div className="space-y-2">
            <label
              htmlFor="mpt_base_url"
              className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
            >
              {t.settings.baseUrlLabel}
            </label>
            <input
              id="mpt_base_url"
              type="url"
              required
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="http://localhost:8080"
              className="w-full px-3.5 py-2.5 text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] placeholder:text-[#525252] focus:border-[#882424] focus:outline-none transition-colors"
            />
            <p className="text-xs leading-relaxed text-[#737373]">
              {t.settings.baseUrlHint}{' '}
              <span className="font-mono text-[#A3A3A3]">
                http://localhost:8080
              </span>
            </p>
          </div>

          {/* API Key */}
          <div className="space-y-2">
            <label
              htmlFor="mpt_api_key"
              className="block font-mono text-xs tracking-[0.02em] text-[#A3A3A3]"
            >
              {t.settings.apiKeyLabel}{' '}
              <span className="text-[#737373]">{t.common.optional}</span>
            </label>
            <div className="relative">
              <input
                id="mpt_api_key"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={t.settings.apiKeyPlaceholder}
                autoComplete="off"
                className="w-full px-3.5 py-2.5 pr-11 text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] placeholder:text-[#525252] placeholder:font-sans focus:border-[#882424] focus:outline-none transition-colors"
              />
              <button
                type="button"
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                onClick={() => setShowKey((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#737373] hover:text-[#E5E5E5] cursor-pointer"
              >
                {showKey ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Dev Proxy Toggle */}
          <div className="pt-4 border-t border-[#2C2C2C] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
            <div className="space-y-1">
              <span className="block font-mono text-xs sm:text-[13px] tracking-[0.02em] text-[#E5E5E5]">
                {t.settings.proxyTitle}
              </span>
              <p className="text-xs leading-relaxed text-[#737373] max-w-xl">
                {t.settings.proxyDesc}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={useProxy}
              onClick={() => setUseProxy((prev) => !prev)}
              className={`h-10 px-3.5 w-full sm:w-auto sm:min-w-[152px] flex items-center justify-between gap-3 rounded-lg border transition-all duration-200 active:scale-[0.98] shrink-0 cursor-pointer ${
                useProxy
                  ? 'bg-[#242424] border-[#7F1D1D] text-[#E5E5E5]'
                  : 'surface-recessed text-[#A3A3A3]'
              }`}
            >
              <span className="font-mono text-xs tracking-[0.02em]">
                {useProxy ? t.settings.proxyOn : t.settings.proxyDirect}
              </span>
              <span
                className={`w-9 h-5 p-0.5 flex items-center rounded-md border transition-colors duration-200 ${
                  useProxy
                    ? 'bg-[#7F1D1D] border-[#882424] justify-end'
                    : 'bg-[#181818] border-[#333333] justify-start'
                }`}
              >
                <motion.span
                  layout
                  transition={{type: 'spring', stiffness: 520, damping: 34}}
                  className="w-3.5 h-3.5 bg-[#E5E5E5] rounded-sm"
                />
              </span>
            </button>
          </div>

          <AnimatePresence initial={false}>
            {savedNotice && (
              <motion.div
                key="settings-saved-notice"
                role="status"
                initial={{opacity: 0, y: -6}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -6}}
                transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                className="p-3 surface-recessed rounded-lg flex items-center gap-2 text-xs font-mono text-[#E5E5E5]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                {t.settings.savedNotice}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="px-4 sm:px-7 py-3.5 sm:py-4.5 bg-[#151515] border-t border-[#2C2C2C] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <button
            type="button"
            onClick={handleReset}
            className="group btn-tactile w-full sm:w-auto min-h-[40px] inline-flex items-center justify-center gap-2 px-4.5 py-2 rounded-lg font-mono text-xs tracking-[0.02em] text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-rotate-90" />
            {t.settings.resetDefaults}
          </button>

          <button
            type="submit"
            className="btn-oxblood w-full sm:w-auto min-h-[40px] px-6 py-2 rounded-lg font-mono text-xs sm:text-sm font-medium tracking-[0.02em] cursor-pointer"
          >
            {t.settings.saveSettings}
          </button>
        </div>
      </form>
    </div>
  );
}
