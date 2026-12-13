import {AnimatePresence, MotionConfig, motion} from 'motion/react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {AppRoute, Sidebar} from './components/Sidebar';
import {ToastContainer} from './components/ToastContainer';
import {getTaskDetail, pingBackend} from './lib/api';
import {PreferencesProvider, usePreferences} from './lib/preferences';
import {loadSettings} from './lib/settings';
import {GeneratePage} from './pages/GeneratePage';
import {HistoryPage} from './pages/HistoryPage';
import {LibraryPage} from './pages/LibraryPage';
import {SettingsPage} from './pages/SettingsPage';
import {
  BackendConnectionStatus,
  CloneDraft,
  MaterialInfo,
  TaskState,
  ToastNotice,
} from './types/mpt';

function normalizeRoute(pathname: string): AppRoute {
  if (pathname === '/history') return '/history';
  if (pathname === '/library') return '/library';
  if (pathname === '/settings') return '/settings';
  return '/';
}

export default function App() {
  return (
    <PreferencesProvider>
      <AppContent />
    </PreferencesProvider>
  );
}

function AppContent() {
  const {t} = usePreferences();
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizeRoute(window.location.pathname),
  );
  const [highlightedTaskId, setHighlightedTaskId] = useState<string | null>(
    null,
  );
  const [cloneDraft, setCloneDraft] = useState<CloneDraft | null>(null);
  const [watchedTaskIds, setWatchedTaskIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [connection, setConnection] = useState<BackendConnectionStatus>({
    status: 'checking',
  });

  const routeRef = useRef<AppRoute>(route);
  routeRef.current = route;
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Global /ping check on initial load
  useEffect(() => {
    const controller = new AbortController();
    pingBackend(loadSettings(), controller.signal)
      .then((res) => {
        setConnection({status: 'connected', latencyMs: res.latencyMs});
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setConnection({
          status: 'offline',
          message: err instanceof Error ? err.message : 'Offline',
        });
      });
    return () => controller.abort();
  }, []);

  const pushToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), {...notice, id}]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 8000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Background watcher for active tasks
  useEffect(() => {
    if (watchedTaskIds.length === 0) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setInterval(async () => {
      const results = await Promise.allSettled(
        watchedTaskIds.map((id) => getTaskDetail(id, controller.signal)),
      );

      const finishedIds: string[] = [];

      results.forEach((res, idx) => {
        if (res.status !== 'fulfilled' || !res.value.data) {
          return;
        }
        const task = res.value.data;
        const taskId = watchedTaskIds[idx];
        if (task.state === TaskState.DONE) {
          finishedIds.push(taskId);
          if (routeRef.current !== '/history') {
            pushToast({
              variant: 'success',
              title: tRef.current.toast.renderComplete,
              message:
                task.video_subject?.trim() ||
                `Task ${taskId.slice(0, 8)} finished successfully.`,
              taskId,
            });
          }
        } else if (task.state === TaskState.FAILED) {
          finishedIds.push(taskId);
          if (routeRef.current !== '/history') {
            pushToast({
              variant: 'error',
              title: tRef.current.toast.renderFailed,
              message:
                task.error ||
                task.video_subject?.trim() ||
                `Task ${taskId.slice(0, 8)} terminated with an error.`,
              taskId,
            });
          }
        }
      });

      if (finishedIds.length > 0) {
        setWatchedTaskIds((prev) =>
          prev.filter((id) => !finishedIds.includes(id)),
        );
      }
    }, 3000);

    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [watchedTaskIds, pushToast]);

  const navigate = useCallback((nextRoute: AppRoute) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({top: 0, behavior: 'auto'});
  }, []);

  const handleTaskCreated = useCallback(
    (taskId: string) => {
      setHighlightedTaskId(taskId);
      setWatchedTaskIds((prev) =>
        prev.includes(taskId) ? prev : [...prev, taskId],
      );
      navigate('/history');
    },
    [navigate],
  );

  const handleViewTask = useCallback(
    (taskId: string) => {
      setHighlightedTaskId(taskId);
      navigate('/history');
    },
    [navigate],
  );

  const handleCloneTask = useCallback(
    (draft: CloneDraft) => {
      setCloneDraft(draft);
      navigate('/');
    },
    [navigate],
  );

  const handleUseBgmInGenerate = useCallback(
    (bgmFile: string) => {
      setCloneDraft((prev) => ({
        video_subject: prev?.video_subject || '',
        ...prev,
        bgm_type: 'custom',
        bgm_file: bgmFile,
      }));
      navigate('/');
    },
    [navigate],
  );

  const handleUseMaterialsInGenerate = useCallback(
    (materials: MaterialInfo[]) => {
      setCloneDraft((prev) => ({
        video_subject: prev?.video_subject || '',
        ...prev,
        video_source: 'local',
        video_materials: materials,
      }));
      navigate('/');
    },
    [navigate],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-blueprint-grid text-[#E5E5E5] flex flex-col md:flex-row overflow-x-hidden">
        <Sidebar
          currentRoute={route}
          onNavigate={navigate}
          connection={connection}
          activeWatchCount={watchedTaskIds.length}
        />

        <main className="flex-1 md:pl-60 min-w-0">
          <div className="max-w-[1120px] mx-auto px-3.5 pt-4 pb-24 sm:px-8 sm:py-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={route}
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -6}}
                transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
              >
                {route === '/' && (
                  <GeneratePage
                    onTaskCreated={handleTaskCreated}
                    onNavigate={navigate}
                    cloneDraft={cloneDraft}
                    onClearCloneDraft={() => setCloneDraft(null)}
                  />
                )}
                {route === '/history' && (
                  <HistoryPage
                    highlightedTaskId={highlightedTaskId}
                    onClearHighlight={() => setHighlightedTaskId(null)}
                    onNavigate={navigate}
                    onCloneTask={handleCloneTask}
                  />
                )}
                {route === '/library' && (
                  <LibraryPage
                    onUseBgmInGenerate={handleUseBgmInGenerate}
                    onUseMaterialsInGenerate={handleUseMaterialsInGenerate}
                  />
                )}
                {route === '/settings' && (
                  <SettingsPage onConnectionChange={setConnection} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <ToastContainer
          toasts={toasts}
          onDismiss={dismissToast}
          onViewTask={handleViewTask}
        />
      </div>
    </MotionConfig>
  );
}
