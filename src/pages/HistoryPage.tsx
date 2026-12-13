import {
  AlertCircle,
  AlertTriangle,
  Check,
  Clock,
  Copy,
  CopyPlus,
  Download,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AppRoute} from '../components/Sidebar';
import {
  deleteTask,
  getTaskDetail,
  listTasks,
  MptApiError,
  rewriteMediaUrl,
} from '../lib/api';
import {
  clearLastCreatedTaskId,
  loadLastCreatedTaskId,
  loadSettings,
} from '../lib/settings';
import {usePreferences} from '../lib/preferences';
import {CloneDraft, MptTask, TaskState} from '../types/mpt';

interface HistoryPageProps {
  highlightedTaskId: string | null;
  onClearHighlight: () => void;
  onNavigate: (route: AppRoute) => void;
  onCloneTask: (draft: CloneDraft) => void;
}

type StatusFilter = 'all' | 'processing' | 'done' | 'failed';
type ViewMode = 'list' | 'grid';

const PAGE_SIZE = 20;
const POLL_INTERVAL_MS = 2000;

function isTerminalState(state: number): boolean {
  return state === TaskState.DONE || state === TaskState.FAILED;
}

function formatCreatedTime(value?: string | number): string {
  if (value === undefined || value === null || value === '') {
    return 'Timestamp unavailable';
  }
  const asNum = typeof value === 'number' ? value : Number(value);
  let date: Date;
  if (!Number.isNaN(asNum) && String(value).trim() !== '') {
    date = new Date(asNum < 1e12 ? asNum * 1000 : asNum);
  } else {
    date = new Date(String(value));
  }
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function getTimestampValue(value?: string | number): number {
  if (value === undefined || value === null || value === '') {
    return 0;
  }
  const asNum = typeof value === 'number' ? value : Number(value);
  if (!Number.isNaN(asNum) && String(value).trim() !== '') {
    return asNum < 1e12 ? asNum * 1000 : asNum;
  }
  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function shortTaskId(taskId: string): string {
  if (taskId.length <= 12) {
    return taskId;
  }
  return `${taskId.slice(0, 8)}…${taskId.slice(-4)}`;
}

export function HistoryPage({
  highlightedTaskId,
  onClearHighlight,
  onNavigate,
  onCloneTask,
}: HistoryPageProps) {
  const {t} = usePreferences();
  const [tasks, setTasks] = useState<MptTask[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmClearFailed, setConfirmClearFailed] = useState(false);
  const [clearingFailed, setClearingFailed] = useState(false);
  const [selectedVideoIdx, setSelectedVideoIdx] = useState<
    Record<string, number>
  >({});

  const settings = useMemo(() => loadSettings(), []);
  const activeHighlightId = highlightedTaskId || loadLastCreatedTaskId();
  const pollingInFlightRef = useRef(false);

  const fetchTasks = useCallback(
    async (
      targetPage: number,
      isManualRefresh = false,
      signal?: AbortSignal,
    ) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorMessage(null);

      try {
        const res = await listTasks(targetPage, PAGE_SIZE, signal);
        const fetchedTasks = Array.isArray(res.data?.tasks)
          ? res.data.tasks
          : [];

        let merged = [...fetchedTasks];

        if (
          targetPage === 1 &&
          activeHighlightId &&
          !merged.some((t) => t.task_id === activeHighlightId)
        ) {
          try {
            const detailRes = await getTaskDetail(activeHighlightId, signal);
            if (detailRes.data) {
              merged = [detailRes.data, ...merged];
            }
          } catch {
            // Task may have been removed; ignore
          }
        }

        merged.sort((a, b) => {
          const timeA = getTimestampValue(a.created_time);
          const timeB = getTimestampValue(b.created_time);
          if (timeA !== timeB) {
            return timeB - timeA;
          }
          if (activeHighlightId) {
            if (a.task_id === activeHighlightId) return -1;
            if (b.task_id === activeHighlightId) return 1;
          }
          return 0;
        });

        setTasks(merged);
        setTotal(
          typeof res.data?.total === 'number' ? res.data.total : merged.length,
        );
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (err instanceof MptApiError) {
          setErrorMessage(err.message);
        } else if (err instanceof Error) {
          setErrorMessage(err.message);
        } else {
          setErrorMessage('Failed to load task history.');
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [activeHighlightId],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchTasks(page, false, controller.signal);
    return () => controller.abort();
  }, [fetchTasks, page]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'r' && !loading && !refreshing) {
        void fetchTasks(page, true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fetchTasks, loading, page, refreshing]);

  const activeTaskIdsKey = useMemo(
    () =>
      tasks
        .filter((t) => !isTerminalState(t.state))
        .map((t) => t.task_id)
        .join(','),
    [tasks],
  );

  useEffect(() => {
    if (!activeTaskIdsKey) {
      return;
    }

    const activeIds = activeTaskIdsKey.split(',').filter(Boolean);
    const controller = new AbortController();

    const pollOnce = async () => {
      if (pollingInFlightRef.current) {
        return;
      }
      pollingInFlightRef.current = true;
      try {
        const results = await Promise.allSettled(
          activeIds.map((id) => getTaskDetail(id, controller.signal)),
        );

        const updates = new Map<string, Partial<MptTask>>();
        results.forEach((result, idx) => {
          if (result.status === 'fulfilled' && result.value.data) {
            const detail = result.value.data;
            updates.set(activeIds[idx], {
              state: detail.state,
              progress: detail.progress,
              videos: detail.videos,
              audio_file: detail.audio_file,
              subtitle_path: detail.subtitle_path,
              error: detail.error,
              failed_stage: detail.failed_stage,
              video_subject: detail.video_subject,
              created_time: detail.created_time,
              params: detail.params,
            });
          }
        });

        if (updates.size > 0) {
          setTasks((prev) =>
            prev.map((task) => {
              const patch = updates.get(task.task_id);
              if (!patch) {
                return task;
              }
              return {
                ...task,
                ...patch,
                video_subject: patch.video_subject ?? task.video_subject,
                created_time: patch.created_time ?? task.created_time,
                params: patch.params ?? task.params,
                audio_file: patch.audio_file ?? task.audio_file,
                subtitle_path: patch.subtitle_path ?? task.subtitle_path,
                videos:
                  Array.isArray(patch.videos) && patch.videos.length > 0
                    ? patch.videos
                    : task.videos,
              };
            }),
          );
        }
      } finally {
        pollingInFlightRef.current = false;
      }
    };

    const timer = window.setInterval(pollOnce, POLL_INTERVAL_MS);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [activeTaskIdsKey]);

  const counts = useMemo(() => {
    let processing = 0;
    let done = 0;
    let failed = 0;
    for (const t of tasks) {
      if (t.state === TaskState.DONE) done++;
      else if (t.state === TaskState.FAILED) failed++;
      else processing++;
    }
    return {
      all: tasks.length,
      processing,
      done,
      failed,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter === 'done' && task.state !== TaskState.DONE) {
        return false;
      }
      if (statusFilter === 'failed' && task.state !== TaskState.FAILED) {
        return false;
      }
      if (statusFilter === 'processing' && isTerminalState(task.state)) {
        return false;
      }
      if (q) {
        const subjectMatch = (task.video_subject || '')
          .toLowerCase()
          .includes(q);
        const idMatch = task.task_id.toLowerCase().includes(q);
        return subjectMatch || idMatch;
      }
      return true;
    });
  }, [tasks, searchQuery, statusFilter]);

  const handleCopyTaskId = async (taskId: string) => {
    try {
      await navigator.clipboard.writeText(taskId);
      setCopiedId(taskId);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === taskId ? null : prev));
      }, 1500);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDelete = async (taskId: string) => {
    setActionError(null);
    setDeletingId(taskId);
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.task_id !== taskId));
      setTotal((prev) => Math.max(0, prev - 1));
      if (activeHighlightId === taskId) {
        clearLastCreatedTaskId();
        onClearHighlight();
      }
      setConfirmDeleteId(null);
    } catch (err) {
      if (err instanceof MptApiError) {
        setActionError(`Delete failed (${shortTaskId(taskId)}): ${err.message}`);
      } else if (err instanceof Error) {
        setActionError(`Delete failed: ${err.message}`);
      } else {
        setActionError('Failed to delete task.');
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearFailed = async () => {
    const failedTasks = tasks.filter((t) => t.state === TaskState.FAILED);
    if (failedTasks.length === 0) {
      setConfirmClearFailed(false);
      return;
    }

    setActionError(null);
    setClearingFailed(true);
    try {
      const results = await Promise.allSettled(
        failedTasks.map((t) => deleteTask(t.task_id)),
      );
      const deletedIds = new Set<string>();
      let failedCount = 0;
      results.forEach((res, idx) => {
        if (res.status === 'fulfilled') {
          deletedIds.add(failedTasks[idx].task_id);
        } else {
          failedCount++;
        }
      });

      if (deletedIds.size > 0) {
        setTasks((prev) => prev.filter((t) => !deletedIds.has(t.task_id)));
        setTotal((prev) => Math.max(0, prev - deletedIds.size));
      }
      if (failedCount > 0) {
        setActionError(
          `Cleared ${deletedIds.size} task(s), but ${failedCount} failed to delete.`,
        );
      }
      setConfirmClearFailed(false);
    } finally {
      setClearingFailed(false);
    }
  };

  const handleClone = (task: MptTask) => {
    const p = task.params;
    onCloneTask({
      video_subject: task.video_subject || p?.video_subject || '',
      video_aspect: p?.video_aspect ?? task.video_aspect,
      video_language: p?.video_language ?? task.video_language,
      video_script: p?.video_script ?? task.video_script,
      voice_name: p?.voice_name ?? task.voice_name,
      paragraph_number: p?.paragraph_number,
      video_clip_duration: p?.video_clip_duration,
      video_count: p?.video_count,
      n_threads: p?.n_threads,
      subtitle_enabled: p?.subtitle_enabled,
      bgm_type: p?.bgm_type,
      bgm_file: p?.bgm_file,
      bgm_volume: p?.bgm_volume,
      video_source: p?.video_source,
      video_concat_mode: p?.video_concat_mode,
      video_transition_mode: p?.video_transition_mode,
      video_terms: p?.video_terms,
      video_materials: p?.video_materials,
      voice_rate: p?.voice_rate,
      voice_volume: p?.voice_volume,
      subtitle_position: p?.subtitle_position,
      custom_position: p?.custom_position,
      font_name: p?.font_name,
      font_size: p?.font_size,
      text_fore_color: p?.text_fore_color,
      stroke_color: p?.stroke_color,
      stroke_width: p?.stroke_width,
    });
  };

  const handleDismissHighlight = () => {
    clearLastCreatedTaskId();
    onClearHighlight();
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-5 sm:space-y-7">
      <header className="border-b border-[#2E2E2E] pb-4 sm:pb-5 flex flex-wrap items-end justify-between gap-3.5 sm:gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.03em] text-[#A3A3A3] mb-1 sm:mb-1.5">
            {t.history.eyebrow}
          </p>
          <h1 className="text-xl sm:text-3xl font-semibold tracking-wide text-[#E5E5E5] flex items-center gap-2.5">
            <img
              src="/assets/aistudio/business_table_order_report_history_2332_ccd64657.png"
              alt=""
              aria-hidden="true"
              className="w-5 h-5 sm:w-7 sm:h-7 object-contain shrink-0"
            />
            <span>{t.history.title}</span>
          </h1>
          <div className="mt-1.5 flex items-center gap-2 text-xs font-mono tabular-nums text-[#A3A3A3]">
            <span>{t.history.totalTasks(total)}</span>
            <span aria-hidden="true">·</span>
            <span>{t.common.pageOf(page, totalPages)}</span>
          </div>
        </div>

        <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchTasks(page, true)}
            disabled={loading || refreshing}
            title="Refresh queue (Shortcut: R)"
            className="group btn-tactile min-h-[38px] inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg font-mono text-xs tracking-[0.02em] text-[#E5E5E5] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 transition-transform duration-300 ${
                refreshing ? 'animate-spin' : 'group-hover:rotate-90'
              }`}
            />
            {t.history.refresh}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="btn-oxblood min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-mono text-xs font-medium tracking-[0.02em] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.history.newVideo}
          </button>
        </div>
      </header>

      {/* Search, Filter Tabs, View Switcher & Bulk Clear Failed */}
      {!loading && !errorMessage && tasks.length > 0 && (
        <div className="surface-3d rounded-xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-3.5">
          {/* Search + Status Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
            <div className="relative w-full sm:flex-1 sm:max-w-xs">
              <Search className="pointer-events-none w-3.5 h-3.5 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.history.searchPlaceholder}
                aria-label="Search tasks"
                className="w-full h-9.5 sm:h-10 pl-9 pr-8 text-xs sm:text-sm font-mono surface-recessed rounded-lg text-[#E5E5E5] placeholder:text-[#525252] focus:border-[#882424] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#E5E5E5] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Segmented Status Filters */}
            <div
              role="group"
              aria-label="Filter by status"
              className="grid grid-cols-4 sm:flex sm:flex-wrap items-center gap-1 p-1.5 surface-recessed rounded-lg"
            >
              {(
                [
                  {
                    key: 'all',
                    label: t.history.filterAll,
                    mobileLabel: t.history.filterAll,
                    count: counts.all,
                  },
                  {
                    key: 'processing',
                    label: t.history.filterProcessing,
                    mobileLabel: t.history.filterActiveMobile,
                    count: counts.processing,
                  },
                  {
                    key: 'done',
                    label: t.history.filterDone,
                    mobileLabel: t.history.filterDone,
                    count: counts.done,
                  },
                  {
                    key: 'failed',
                    label: t.history.filterFailed,
                    mobileLabel: t.history.filterFailed,
                    count: counts.failed,
                  },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`relative min-w-0 px-1.5 sm:px-3 py-1.5 rounded-md font-mono text-[11px] sm:text-xs tracking-[0.02em] transition-colors active:scale-[0.97] whitespace-nowrap text-center cursor-pointer ${
                      active
                        ? 'text-[#E5E5E5]'
                        : 'text-[#A3A3A3] hover:text-[#E5E5E5]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="history-filter-active"
                        transition={{type: 'spring', stiffness: 460, damping: 34}}
                        className="absolute inset-0 rounded-md bg-[#242424] border border-[#7F1D1D]"
                      />
                    )}
                    <span className="relative z-10">
                      <span className="sm:hidden">{tab.mobileLabel}</span>
                      <span className="hidden sm:inline">{tab.label}</span>{' '}
                      <span className="tabular-nums text-[#737373]">
                        ({tab.count})
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bulk Clear Failed & View Switcher */}
          <div className="flex items-center justify-end gap-2.5 shrink-0">
            {counts.failed > 0 && (
              <>
                {confirmClearFailed ? (
                  <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-2">
                    <button
                      type="button"
                      disabled={clearingFailed}
                      onClick={handleClearFailed}
                      className="btn-oxblood h-9 px-3 rounded-lg font-mono text-xs tracking-[0.02em] whitespace-nowrap cursor-pointer"
                    >
                      {clearingFailed
                        ? t.history.clearing
                        : `${t.common.confirm} (${counts.failed})`}
                    </button>
                    <button
                      type="button"
                      disabled={clearingFailed}
                      onClick={() => setConfirmClearFailed(false)}
                      className="btn-tactile h-9 px-3 rounded-lg font-mono text-xs tracking-[0.02em] text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer"
                    >
                      {t.common.cancel}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearFailed(true)}
                    className="btn-tactile w-full sm:w-auto h-9 px-3.5 rounded-lg font-mono text-xs tracking-[0.02em] text-[#A3A3A3] hover:text-[#C98585] hover:!border-[#7F1D1D] whitespace-nowrap cursor-pointer"
                  >
                    {t.history.clearFailed(counts.failed)}
                  </button>
                )}
              </>
            )}

            <div
              role="group"
              aria-label="Layout view mode"
              className="hidden lg:flex items-center p-0.5 surface-recessed rounded-lg"
            >
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#282828] text-[#E5E5E5] shadow-sm'
                    : 'text-[#737373] hover:text-[#E5E5E5]'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#282828] text-[#E5E5E5] shadow-sm'
                    : 'text-[#737373] hover:text-[#E5E5E5]'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Error Banner */}
      <AnimatePresence initial={false}>
        {actionError && (
          <motion.div
            key="history-action-error"
            role="alert"
            initial={{opacity: 0, y: -6}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -6}}
            transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            className="surface-3d !border-[#7F1D1D] p-4 rounded-xl flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-2.5 text-sm text-[#E5E5E5]">
              <AlertCircle className="w-4 h-4 text-[#B94A4A] shrink-0" />
              <span>{actionError}</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss error"
              onClick={() => setActionError(null)}
              className="text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Initial Loading Skeleton */}
      {loading && (
        <div className="space-y-4" aria-busy="true" aria-label="Loading tasks">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="surface-3d rounded-xl p-5 space-y-4 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-48 bg-[#262626] rounded-md" />
                <div className="h-4 w-24 bg-[#262626] rounded-md" />
              </div>
              <div className="h-5 w-2/3 bg-[#262626] rounded-md" />
              <div className="h-2.5 w-full bg-[#262626] rounded-md" />
            </div>
          ))}
        </div>
      )}

      {/* Page Fetch Error State */}
      {!loading && errorMessage && (
        <div
          role="alert"
          className="surface-3d !border-[#7F1D1D] rounded-xl p-6 space-y-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#B94A4A] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-mono text-xs sm:text-sm tracking-[0.02em] text-[#C98585]">
                {t.history.unableToLoad}
              </h2>
              <p className="text-sm text-[#E5E5E5]">{errorMessage}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => fetchTasks(page, false)}
              className="btn-oxblood px-4 py-2 rounded-lg font-mono text-xs tracking-[0.02em] cursor-pointer"
            >
              {t.common.retry}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/settings')}
              className="btn-tactile px-4 py-2 rounded-lg font-mono text-xs tracking-[0.02em] text-[#E5E5E5] cursor-pointer"
            >
              {t.history.checkSettings}
            </button>
          </div>
        </div>
      )}

      {/* Empty State: No Tasks */}
      {!loading && !errorMessage && tasks.length === 0 && (
        <div className="surface-3d rounded-xl px-6 py-14 text-center space-y-4">
          <div className="mx-auto w-12 h-12 flex items-center justify-center surface-recessed rounded-xl p-2">
            <img
              src="/assets/aistudio/iconfinder-videoeditorfilmsproduction-3993846_112661_f196768e.png"
              alt=""
              aria-hidden="true"
              className="w-7 h-7 object-contain"
            />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-base font-semibold text-[#E5E5E5]">
              {t.history.emptyTitle}
            </h2>
            <p className="text-sm text-[#A3A3A3]">
              {t.history.emptyDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="btn-oxblood inline-flex items-center px-5 py-2.5 rounded-lg font-mono text-xs sm:text-sm font-medium tracking-[0.02em] cursor-pointer"
          >
            {t.history.createFirst}
          </button>
        </div>
      )}

      {/* Empty State: Filter / Search Mismatch */}
      {!loading &&
        !errorMessage &&
        tasks.length > 0 &&
        filteredTasks.length === 0 && (
          <div className="surface-3d rounded-xl px-6 py-10 text-center space-y-3">
            <p className="text-sm text-[#A3A3A3]">
              {t.history.noMatch}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="btn-tactile px-4 py-2 rounded-lg font-mono text-xs tracking-[0.02em] text-[#E5E5E5] cursor-pointer"
            >
              {t.history.resetFilters}
            </button>
          </div>
        )}

      {/* Task Cards List / Grid */}
      {!loading && !errorMessage && filteredTasks.length > 0 && (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-start'
              : 'space-y-4 sm:space-y-5'
          }
        >
          <AnimatePresence initial={false}>
            {filteredTasks.map((task) => {
              const isHighlighted = activeHighlightId === task.task_id;
              const isProcessing =
                task.state === TaskState.PROCESSING ||
                (!isTerminalState(task.state) && task.state !== TaskState.FAILED);
              const isDone = task.state === TaskState.DONE;
              const isFailed = task.state === TaskState.FAILED;
              const clampedProgress = Math.max(
                0,
                Math.min(100, Math.round(Number(task.progress) || 0)),
              );

              const rawVideos = Array.isArray(task.videos)
                ? task.videos
                : Array.isArray(task.combined_videos)
                  ? task.combined_videos
                  : [];
              const videos = rawVideos;
              const activeIdx = Math.min(
                selectedVideoIdx[task.task_id] ?? 0,
                Math.max(0, videos.length - 1),
              );
              const activeVideoRaw = videos[activeIdx] || '';
              const activeVideoSrc = rewriteMediaUrl(activeVideoRaw, settings);
              const audioSrc = task.audio_file
                ? rewriteMediaUrl(task.audio_file, settings)
                : '';
              const subtitleList = task.subtitle_path
                ? [task.subtitle_path]
                : [];
              const hasAnyOutput =
                videos.length > 0 || Boolean(audioSrc) || subtitleList.length > 0;

              return (
                <motion.article
                  layout="position"
                  key={task.task_id}
                  initial={{opacity: 0, y: 10}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, scale: 0.97}}
                  transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
                  className={`surface-3d surface-3d-hover rounded-xl transition-colors ${
                    isHighlighted ? '!border-[#882424]' : ''
                  }`}
                >
                <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                  {/* Top Metadata + State + Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[11px] sm:text-xs font-mono text-[#A3A3A3] min-w-0">
                      <button
                        type="button"
                        onClick={() => handleCopyTaskId(task.task_id)}
                        title={`Task ID: ${task.task_id} (Click to copy)`}
                        className="inline-flex items-center gap-1 text-[#E5E5E5] hover:text-[#C98585] transition-colors cursor-pointer"
                      >
                        <span className="tabular-nums">
                          {shortTaskId(task.task_id)}
                        </span>
                        {copiedId === task.task_id ? (
                          <Check className="w-3 h-3 text-[#22C55E]" />
                        ) : (
                          <Copy className="w-3 h-3 text-[#737373]" />
                        )}
                      </button>

                      <span aria-hidden="true" className="text-[#525252]">
                        ·
                      </span>
                      <span className="tabular-nums">
                        {formatCreatedTime(task.created_time)}
                      </span>

                      <span aria-hidden="true" className="text-[#525252]">
                        ·
                      </span>

                      {task.state === TaskState.PROCESSING && (
                        <span className="inline-flex items-center gap-1 text-[#C98585] font-medium">
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#882424] rounded-full animate-pulse"
                          />
                          {t.history.processing}
                        </span>
                      )}
                      {isDone && (
                        <span className="inline-flex items-center gap-1 text-[#D4D4D4] font-medium">
                          <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#22C55E]" />
                          {t.history.done}
                        </span>
                      )}
                      {isFailed && (
                        <span className="inline-flex items-center gap-1 text-[#B94A4A] font-medium">
                          <AlertTriangle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#B94A4A]" />
                          {t.history.failed}
                        </span>
                      )}
                      {task.state !== TaskState.PROCESSING &&
                        !isDone &&
                        !isFailed && (
                          <span className="inline-flex items-center gap-1 text-[#A3A3A3] font-medium">
                            <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#737373]" />
                            {t.history.queued} ({task.state})
                          </span>
                        )}

                      {isHighlighted && (
                        <>
                          <span aria-hidden="true" className="text-[#525252]">
                            ·
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#9E3636]">
                            {t.history.newBadge}
                            <button
                              type="button"
                              aria-label="Dismiss highlight"
                              onClick={handleDismissHighlight}
                              className="text-[#737373] hover:text-[#E5E5E5] ml-0.5 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        </>
                      )}
                    </div>

                    {/* Clone & Delete Controls */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleClone(task)}
                        title="Load this task's settings into Generate"
                        className="group btn-tactile inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md font-mono text-xs tracking-[0.02em] text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer"
                      >
                        <CopyPlus className="w-3 h-3 transition-transform duration-200 group-hover:scale-110" />
                        {t.history.clone}
                      </button>

                      {confirmDeleteId === task.task_id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deletingId === task.task_id}
                            onClick={() => handleDelete(task.task_id)}
                            className="btn-oxblood px-2.5 sm:px-3 py-1.5 rounded-md font-mono text-xs tracking-[0.02em] cursor-pointer"
                          >
                            {deletingId === task.task_id
                              ? t.history.deleting
                              : t.common.confirm}
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === task.task_id}
                            onClick={() => setConfirmDeleteId(null)}
                            className="btn-tactile px-2.5 py-1.5 rounded-md font-mono text-xs tracking-[0.02em] text-[#A3A3A3] hover:text-[#E5E5E5] cursor-pointer"
                          >
                            {t.common.cancel}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete task ${task.task_id}`}
                          onClick={() => setConfirmDeleteId(task.task_id)}
                          className="group btn-tactile inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md font-mono text-xs tracking-[0.02em] text-[#A3A3A3] hover:text-[#B94A4A] hover:!border-[#7F1D1D] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3 transition-transform duration-200 group-hover:scale-110" />
                          {t.history.delete}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Subject Title */}
                  <h2 className="text-base sm:text-lg leading-snug font-medium text-[#E5E5E5] break-words">
                    {task.video_subject?.trim() || t.history.untitledTask}
                  </h2>

                  {/* Recessed Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-xs text-[#A3A3A3]">
                      <span className="tracking-[0.02em]">
                        {isProcessing
                          ? t.history.pollingEvery2s
                          : isDone
                            ? t.history.renderComplete
                            : t.history.renderTerminated}
                      </span>
                      <span className="tabular-nums text-[#E5E5E5]">
                        {clampedProgress}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={clampedProgress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-2 sm:h-2.5 w-full surface-recessed rounded-md overflow-hidden p-[1px]"
                    >
                      <div
                        className={`h-full rounded-sm transition-[width] duration-300 ${
                          isFailed
                            ? 'bg-[#882424]'
                            : isDone
                              ? 'bg-[#666666]'
                              : 'bg-[#882424]'
                        }`}
                        style={{width: `${clampedProgress}%`}}
                      />
                    </div>
                  </div>

                  {/* Failure Detail */}
                  {isFailed && (task.error || task.failed_stage) && (
                    <div className="p-4 bg-[#7F1D1D]/15 border border-[#7F1D1D] rounded-lg text-xs sm:text-sm font-mono space-y-1.5">
                      {task.failed_stage && (
                        <p className="text-[#C98585] tracking-[0.02em]">
                          {t.history.stage}: {task.failed_stage}
                        </p>
                      )}
                      {task.error && (
                        <p className="text-[#E5E5E5] break-words font-sans text-xs sm:text-sm leading-relaxed">
                          {task.error}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Done Video Preview & Download */}
                  {isDone && videos.length > 0 && (
                    <div className="pt-3.5 border-t border-[#2C2C2C] space-y-3">
                      {videos.length > 1 && (
                        <div className="flex flex-wrap items-center gap-2">
                          {videos.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setSelectedVideoIdx((prev) => ({
                                  ...prev,
                                  [task.task_id]: idx,
                                }))
                              }
                              className={`px-3 py-1.5 rounded-md border font-mono text-xs tracking-[0.02em] transition-all active:scale-[0.97] cursor-pointer ${
                                activeIdx === idx
                                  ? 'bg-[#262626] border-[#882424] text-[#E5E5E5]'
                                  : 'surface-recessed text-[#A3A3A3] hover:text-[#E5E5E5]'
                              }`}
                            >
                              {t.history.clip(idx + 1)}
                            </button>
                          ))}
                        </div>
                      )}

                      <motion.div
                        key={activeVideoSrc}
                        initial={{opacity: 0.5}}
                        animate={{opacity: 1}}
                        transition={{duration: 0.2}}
                        className="surface-recessed rounded-lg overflow-hidden"
                      >
                        <video
                          controls
                          preload="metadata"
                          src={activeVideoSrc}
                          className={`w-full block bg-black ${
                            viewMode === 'grid'
                              ? 'max-h-[220px] sm:max-h-[280px]'
                              : 'max-h-[240px] sm:max-h-[440px]'
                          }`}
                        />
                      </motion.div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                        <span className="font-mono text-[11px] sm:text-xs text-[#737373] truncate w-full sm:max-w-[60%]">
                          {activeVideoSrc}
                        </span>
                        <a
                          href={activeVideoSrc}
                          download={`mpt-${task.task_id.slice(0, 8)}-${activeIdx + 1}.mp4`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group btn-tactile w-full sm:w-auto min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 hover:!border-[#882424] rounded-lg font-mono text-xs tracking-[0.02em] text-[#E5E5E5] whitespace-nowrap shrink-0"
                        >
                          <Download className="w-3.5 h-3.5 text-[#9E3636] transition-transform duration-200 group-hover:translate-y-0.5" />
                          {t.history.download}
                        </a>
                      </div>
                    </div>
                  )}

                  {isDone && audioSrc && (
                    <div className="pt-3.5 border-t border-[#2C2C2C] space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.02em] text-[#A3A3A3]">
                          <img
                            src="/assets/aistudio/1486564396-audio_81506_ee95d6f9.png"
                            alt=""
                            aria-hidden="true"
                            className="w-4 h-4 object-contain shrink-0"
                          />
                          {t.history.audioTrack}
                        </span>
                        <a
                          href={audioSrc}
                          download={`mpt-${task.task_id.slice(0, 8)}.mp3`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md font-mono text-xs tracking-[0.02em] text-[#E5E5E5]"
                        >
                          <Download className="w-3 h-3 text-[#9E3636] transition-transform duration-200 group-hover:translate-y-0.5" />
                          {t.history.downloadAudio}
                        </a>
                      </div>
                      <audio
                        controls
                        preload="metadata"
                        src={audioSrc}
                        className="w-full h-10"
                      />
                    </div>
                  )}

                  {isDone && subtitleList.length > 0 && (
                    <div className="pt-3.5 border-t border-[#2C2C2C] flex flex-wrap items-center justify-between gap-2.5">
                      <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.02em] text-[#A3A3A3]">
                        <img
                          src="/assets/aistudio/Subtitles_30143_5ca5095a.png"
                          alt=""
                          aria-hidden="true"
                          className="w-4 h-4 object-contain shrink-0"
                        />
                        {t.history.subtitleOutput}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {subtitleList.map((subUrl, sIdx) => {
                          const rewrittenSub = rewriteMediaUrl(subUrl, settings);
                          return (
                            <a
                              key={subUrl}
                              href={rewrittenSub}
                              download={`mpt-${task.task_id.slice(0, 8)}-${sIdx + 1}.srt`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md font-mono text-xs tracking-[0.02em] text-[#E5E5E5]"
                            >
                              <Download className="w-3 h-3 text-[#9E3636] transition-transform duration-200 group-hover:translate-y-0.5" />
                              {t.history.downloadSrt}
                              {subtitleList.length > 1 ? ` ${sIdx + 1}` : ''}
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {isDone && !hasAnyOutput && (
                    <p className="font-mono text-xs leading-relaxed text-[#737373]">
                      {t.history.noOutputsReturned}
                    </p>
                  )}
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination */}
      {!loading && !errorMessage && totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 border-t border-[#2E2E2E]">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn-tactile min-h-[38px] px-4 py-2 rounded-lg font-mono text-xs tracking-[0.02em] text-[#E5E5E5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {t.common.previous}
          </button>
          <span className="font-mono text-xs tabular-nums text-[#A3A3A3]">
            {t.common.pageShort(page, totalPages)}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="btn-tactile min-h-[38px] px-4 py-2 rounded-lg font-mono text-xs tracking-[0.02em] text-[#E5E5E5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {t.common.next}
          </button>
        </div>
      )}
    </div>
  );
}
