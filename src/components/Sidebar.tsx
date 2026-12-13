import {ChevronDown, Globe, Moon, Sun, Wifi, WifiOff} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React from 'react';
import {UI_LANGUAGES, UiLanguage} from '../lib/i18n';
import {usePreferences} from '../lib/preferences';
import {BackendConnectionStatus} from '../types/mpt';

export type AppRoute = '/' | '/history' | '/library' | '/settings';

interface SidebarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  connection: BackendConnectionStatus;
  activeWatchCount: number;
}

const VIDEO_ICON_SRC =
  '/assets/aistudio/iconfinder-videoeditorfilmsproduction-3993846_112661_f196768e.png';

interface NavItemConfig {
  route: AppRoute;
  key: 'generate' | 'history' | 'library' | 'settings';
  imgSrc: string;
}

const NAV_ITEMS: NavItemConfig[] = [
  {
    route: '/',
    key: 'generate',
    imgSrc:
      '/assets/aistudio/generatetables_ok_home_out_edit_generar_1491_9df394ec.png',
  },
  {
    route: '/history',
    key: 'history',
    imgSrc:
      '/assets/aistudio/business_table_order_report_history_2332_ccd64657.png',
  },
  {
    route: '/library',
    key: 'library',
    imgSrc:
      '/assets/aistudio/reading_education_knowledge_learning_library_book_icon_256746_4c3cb5aa.png',
  },
  {
    route: '/settings',
    key: 'settings',
    imgSrc: '/assets/aistudio/1486564402-settings_81520_24e202a0.png',
  },
];

export function Sidebar({
  currentRoute,
  onNavigate,
  connection,
  activeWatchCount,
}: SidebarProps) {
  const {theme, toggleTheme, language, setLanguage, t} = usePreferences();

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute,
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    e.preventDefault();
    onNavigate(route);
  };

  const currentLangOption =
    UI_LANGUAGES.find((l) => l.code === language) ?? UI_LANGUAGES[0];

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden md:flex md:fixed md:inset-y-0 md:left-0 md:w-60 md:flex-col bg-[#161616] border-r border-[#2A2A2A] z-30">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-[#262626]">
          <div className="w-8 h-8 rounded-md bg-[#111111] border border-[#303030] flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-105 p-1">
            <img
              src={VIDEO_ICON_SRC}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-contain"
            />
          </div>
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="font-mono text-base font-semibold tracking-[0.03em] text-[#E5E5E5] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            MPT Studio
          </a>
        </div>

        <nav aria-label="Primary Navigation" className="flex-1 p-3.5 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = currentRoute === item.route;
            const showActiveCount =
              item.route === '/history' && activeWatchCount > 0;
            const label = t.nav[item.key];
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => handleLinkClick(e, item.route)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative group flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'border-transparent text-[#E5E5E5]'
                    : 'bg-transparent border-transparent text-[#A3A3A3] hover:text-[#E5E5E5] hover:bg-[#1E1E1E] hover:border-[#2E2E2E] transition-all'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="desktop-nav-active"
                    transition={{type: 'spring', stiffness: 420, damping: 34}}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-[#232323] border border-[#7F1D1D]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3 min-w-0">
                  <img
                    src={item.imgSrc}
                    alt=""
                    aria-hidden="true"
                    className={`w-5 h-5 object-contain shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                      isActive ? 'opacity-100' : 'opacity-85 group-hover:opacity-100'
                    }`}
                  />
                  <span className="font-mono text-sm tracking-[0.02em] truncate">
                    {label}
                  </span>
                </span>
                {showActiveCount && (
                  <span className="relative z-10 font-mono text-xs tabular-nums text-[#C98585]">
                    {activeWatchCount}
                  </span>
                )}
              </a>
            );
          })}
        </nav>

        {/* Quick Theme & Language Controls + Connection Link */}
        <div className="p-3.5 border-t border-[#2C2C2C] space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`${t.common.theme}: ${theme === 'dark' ? t.common.dark : t.common.light}`}
              className="btn-tactile h-9 px-2.5 rounded-lg flex items-center justify-center gap-1.5 font-mono text-xs tracking-[0.02em] text-[#E5E5E5] cursor-pointer active:scale-95"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{opacity: 0, rotate: -30, scale: 0.8}}
                  animate={{opacity: 1, rotate: 0, scale: 1}}
                  exit={{opacity: 0, rotate: 30, scale: 0.8}}
                  transition={{duration: 0.16}}
                  className="inline-flex items-center"
                >
                  {theme === 'dark' ? (
                    <Moon className="w-3.5 h-3.5 text-[#C98585]" />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-[#9E3636]" />
                  )}
                </motion.span>
              </AnimatePresence>
              <span className="truncate">
                {theme === 'dark' ? t.common.dark : t.common.light}
              </span>
            </button>

            <div className="relative min-w-0">
              <Globe className="pointer-events-none w-3.5 h-3.5 text-[#A3A3A3] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <select
                aria-label={t.common.language}
                value={language}
                onChange={(e) => setLanguage(e.target.value as UiLanguage)}
                className="w-full h-9 appearance-none pl-7 pr-6 surface-recessed rounded-lg font-mono text-xs text-[#E5E5E5] focus:border-[#882424] focus:outline-none cursor-pointer truncate"
              >
                {UI_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeLabel}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none w-3 h-3 text-[#737373] absolute right-2 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <a
            href="/settings"
            onClick={(e) => handleLinkClick(e, '/settings')}
            className="hover-lift-item block px-3.5 py-2.5 surface-recessed hover:border-[#4A4A4A] rounded-lg"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-mono text-xs tracking-[0.02em] min-w-0">
                {connection.status === 'connected' ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                    <span className="text-[#E5E5E5] truncate">
                      {t.common.backendOnline}
                    </span>
                  </>
                ) : connection.status === 'checking' ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-[#737373] shrink-0" />
                    <span className="text-[#A3A3A3] truncate">
                      {t.common.checking}
                    </span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-[#B94A4A] shrink-0" />
                    <span className="text-[#C98585] truncate">
                      {t.common.offline}
                    </span>
                  </>
                )}
              </span>
              {connection.status === 'connected' && (
                <span className="font-mono text-[11px] tabular-nums text-[#737373] shrink-0">
                  {connection.latencyMs}ms
                </span>
              )}
            </div>
          </a>
        </div>
      </aside>

      {/* Mobile Compact Top Brand, Theme, Language & Connection Bar */}
      <header className="md:hidden bg-[#161616] border-b border-[#2A2A2A] px-3.5 h-12 flex items-center justify-between gap-2">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-mono text-xs font-semibold tracking-[0.03em] text-[#E5E5E5] whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          <img
            src={VIDEO_ICON_SRC}
            alt=""
            aria-hidden="true"
            className="w-4.5 h-4.5 object-contain shrink-0"
          />
          MPT Studio
        </a>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`${t.common.theme}: ${theme === 'dark' ? t.common.dark : t.common.light}`}
            className="surface-recessed w-8 h-7.5 rounded-md inline-flex items-center justify-center active:scale-95 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Moon className="w-3.5 h-3.5 text-[#C98585]" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-[#9E3636]" />
            )}
          </button>

          <label className="relative surface-recessed h-7.5 px-2 rounded-md inline-flex items-center gap-1 cursor-pointer">
            <Globe className="w-3 h-3 text-[#A3A3A3] shrink-0" />
            <span className="font-mono text-[11px] uppercase text-[#E5E5E5]">
              {currentLangOption.shortLabel}
            </span>
            <select
              aria-label={t.common.language}
              value={language}
              onChange={(e) => setLanguage(e.target.value as UiLanguage)}
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
            >
              {UI_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeLabel}
                </option>
              ))}
            </select>
          </label>

          <a
            href="/settings"
            onClick={(e) => handleLinkClick(e, '/settings')}
            className="inline-flex items-center gap-1.5 h-7.5 px-2 surface-recessed rounded-md font-mono text-[11px] tracking-[0.02em] whitespace-nowrap shrink-0"
          >
            {connection.status === 'connected' ? (
              <>
                <Wifi className="w-3 h-3 text-[#22C55E]" />
                <span className="text-[#E5E5E5]">{t.common.online}</span>
                <span className="tabular-nums text-[#737373]">
                  {connection.latencyMs}ms
                </span>
              </>
            ) : connection.status === 'checking' ? (
              <>
                <Wifi className="w-3 h-3 text-[#737373]" />
                <span className="text-[#A3A3A3]">{t.common.check}</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3 h-3 text-[#B94A4A]" />
                <span className="text-[#C98585]">{t.common.offline}</span>
              </>
            )}
          </a>
        </div>
      </header>

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#171717]/95 backdrop-blur-md border-t border-[#2A2A2A] px-2 py-1.5 grid grid-cols-4 gap-1.5"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = currentRoute === item.route;
          const showActiveCount =
            item.route === '/history' && activeWatchCount > 0;
          const label = t.nav[item.key];
          return (
            <a
              key={item.route}
              href={item.route}
              onClick={(e) => handleLinkClick(e, item.route)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-w-0 min-h-[46px] px-1.5 py-1 flex flex-col items-center justify-center gap-1 rounded-lg border transition-colors active:scale-95 ${
                isActive
                  ? 'border-transparent text-[#E5E5E5]'
                  : 'border-transparent text-[#A3A3A3] active:bg-[#222222]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-active"
                  transition={{type: 'spring', stiffness: 440, damping: 35}}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-lg bg-[#232323] border border-[#7F1D1D]"
                />
              )}
              <img
                src={item.imgSrc}
                alt=""
                aria-hidden="true"
                className={`relative z-10 w-4.5 h-4.5 object-contain shrink-0 transition-transform duration-200 ${
                  isActive ? 'scale-105 opacity-100' : 'opacity-85'
                }`}
              />
              <span className="relative z-10 font-mono text-[11px] tracking-[0.02em] leading-none truncate max-w-full">
                {label}
              </span>
              {showActiveCount && (
                <span className="absolute z-10 top-1 right-1.5 font-mono text-[10px] tabular-nums text-[#C98585]">
                  {activeWatchCount}
                </span>
              )}
            </a>
          );
        })}
      </nav>
    </>
  );
}
