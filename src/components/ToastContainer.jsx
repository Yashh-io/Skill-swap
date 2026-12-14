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
            className={`glass-card flex items-start gap-3 rounded-2xl p-4 shadow-2xl transition-all ${
              isError
                ? 'border-rose-400/70 bg-[#2C003E]/95'
                : isSuccess
                ? 'border-emerald-400/70 bg-[#140038]/95'
                : 'border-[#F000D8]/60 bg-[#1E0042]/95'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {isError ? (
                <AlertCircle className="h-5 w-5 text-rose-400" />
              ) : isSuccess ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <Info className="h-5 w-5 text-[#F000D8]" />
              )}
            </div>
            <div className="flex-1 text-sm leading-snug text-white">
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest opacity-75">
                {isError ? 'Validation / Action Blocked' : isSuccess ? 'Confirmed' : 'Notice'}
              </div>
              <div className="mt-0.5 font-medium">{toast.message}</div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
