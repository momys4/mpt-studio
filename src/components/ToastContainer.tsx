import {AlertTriangle, CheckCircle2, Info, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {usePreferences} from '../lib/preferences';
import {ToastNotice} from '../types/mpt';

interface ToastContainerProps {
  toasts: ToastNotice[];
  onDismiss: (id: string) => void;
  onViewTask: (taskId: string) => void;
}

export function ToastContainer({
  toasts,
  onDismiss,
  onViewTask,
}: ToastContainerProps) {
  const {t} = usePreferences();
  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-20 md:bottom-5 left-3.5 right-3.5 sm:left-auto sm:right-5 z-50 flex flex-col gap-2.5 sm:w-[360px] pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{opacity: 0, y: 16, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 10, scale: 0.96}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            role="status"
            className={`pointer-events-auto surface-3d rounded-xl p-4 flex items-start gap-3 ${
              toast.variant === 'error'
                ? '!border-[#882424]'
                : toast.variant === 'success'
                  ? '!border-[#4A4A4A]'
                  : ''
            }`}
          >
            {toast.variant === 'success' && (
              <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
            )}
            {toast.variant === 'error' && (
              <AlertTriangle className="w-4 h-4 text-[#B94A4A] shrink-0 mt-0.5" />
            )}
            {toast.variant === 'info' && (
              <Info className="w-4 h-4 text-[#A3A3A3] shrink-0 mt-0.5" />
            )}

            <div className="flex-1 min-w-0 space-y-1.5">
              <p className="font-mono text-xs sm:text-sm font-medium tracking-[0.02em] text-[#E5E5E5]">
                {toast.title}
              </p>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[#A3A3A3] break-words">
                {toast.message}
              </p>
              {toast.taskId && (
                <button
                  type="button"
                  onClick={() => {
                    onViewTask(toast.taskId!);
                    onDismiss(toast.id);
                  }}
                  className="mt-1 inline-block font-mono text-xs tracking-[0.02em] text-[#C98585] underline underline-offset-4 hover:text-[#E5E5E5] cursor-pointer"
                >
                  {t.toast.viewInHistory}
                </button>
              )}
            </div>

            <button
              type="button"
              aria-label={t.toast.dismiss}
              onClick={() => onDismiss(toast.id)}
              className="text-[#737373] hover:text-[#E5E5E5] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
