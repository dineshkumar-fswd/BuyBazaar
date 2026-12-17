import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const META = {
  success: {
    title: 'Success',
    iconBg: 'bg-primary text-white',
    barBg: 'bg-primary',
    Icon: CheckCircle2,
  },
  error: {
    title: 'Attention',
    iconBg: 'bg-offer text-white',
    barBg: 'bg-offer',
    Icon: AlertCircle,
  },
  info: {
    title: 'Updated',
    iconBg: 'bg-secondary text-white',
    barBg: 'bg-secondary',
    Icon: Info,
  },
};

export default function Toast() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed top-4 left-1/2 z-50 flex w-[calc(100%-1.5rem)] max-w-sm -translate-x-1/2 flex-col gap-2.5 sm:top-5 sm:right-5 sm:left-auto sm:translate-x-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const cfg = META[toast.type] || META.info;
        const Icon = cfg.Icon;

        return (
          <div
            key={toast.id}
            className="pointer-events-auto relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-xl ring-1 ring-slate-950/5 backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/95"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm ${cfg.iconBg}`}
              >
                <Icon className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-extrabold tracking-wider text-slate-400 uppercase">
                  {cfg.title}
                </p>
                <p className="truncate text-xs font-bold text-slate-900 sm:text-sm dark:text-white">
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Animated auto-dismiss progress bar */}
            <div className={`animate-toast-bar absolute right-0 bottom-0 left-0 h-1 ${cfg.barBg}`} />
          </div>
        );
      })}
    </div>
  );
}
