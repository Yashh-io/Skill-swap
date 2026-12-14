import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isSuccess = toast.type === 'success';
        return (
          <div
            key={toast.id}
            role="alert"
            className={`animate-toast-in relative overflow-hidden rounded-2xl border p-4 shadow-lg backdrop-blur-md transition-all ${
              isError
                ? 'border-rose-200 bg-white/95 text-[#1C1917] dark:border-rose-500/35 dark:bg-[#131A2A]/95 dark:text-white'
                : isSuccess
                ? 'border-emerald-200 bg-white/95 text-[#1C1917] dark:border-emerald-500/35 dark:bg-[#131A2A]/95 dark:text-white'
                : 'border-[#E7E5E4] bg-white/95 text-[#1C1917] dark:border-white/[0.08] dark:bg-[#131A2A]/95 dark:text-white'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {isError ? (
                  <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                ) : isSuccess ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-[#34D399]" />
                ) : (
                  <Info className="h-5 w-5 text-[#0D9488] dark:text-indigo-400" />
                )}
              </div>
              <div className="flex-1 text-sm leading-snug">
                <div
                  className={`font-mono text-[10px] font-bold uppercase tracking-widest ${
                    isError
                      ? 'text-rose-700 dark:text-rose-300'
                      : isSuccess
                      ? 'text-emerald-700 dark:text-[#34D399]'
                      : 'text-[#0D9488] dark:text-indigo-300'
                  }`}
                >
                  {isError ? 'Validation / Action Blocked' : isSuccess ? 'Confirmed' : 'Notice'}
                </div>
                <div className="mt-0.5 font-medium dark:text-[#CBD5E1]">{toast.message}</div>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="rounded-lg p-1 text-[#57534E] transition-all duration-200 ease-out hover:bg-[#FAF8F5] hover:text-[#1C1917] dark:text-[#94A3B8] dark:hover:bg-[#172033] dark:hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Shrinking timer progress bar */}
            <div className="absolute inset-x-0 bottom-0 h-0.5 bg-black/[0.05] dark:bg-white/[0.06]">
              <div
                className={`animate-toast-progress h-full w-full ${
                  isError
                    ? 'bg-rose-500 dark:bg-rose-400'
                    : isSuccess
                    ? 'bg-emerald-500 dark:bg-[#34D399]'
                    : 'bg-[#0D9488] dark:bg-indigo-400'
                }`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
