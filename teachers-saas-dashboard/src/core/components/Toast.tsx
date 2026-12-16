"use client";

import { CheckCircle2, X, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "@/i18n/use-translations";

type ToastKind = "success" | "error";
type ToastAction = { label: string; href: string };
type ToastItem = { id: number; kind: ToastKind; message: string; action?: ToastAction };
type ToastApi = { success: (message: string, action?: ToastAction) => void; error: (message: string) => void };

const noop = () => {};
const ToastContext = createContext<ToastApi>({ success: noop, error: noop });

export const useToast = () => useContext(ToastContext);

const MAX_VISIBLE = 3;
const DURATION = { success: 4000, error: 7000 };

function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: (id: number) => void }) {
  const t = useTranslations().common;
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => onDismiss(toast.id), DURATION[toast.kind]);
    return () => clearTimeout(timer);
  }, [paused, toast.id, toast.kind, onDismiss]);

  const isError = toast.kind === "error";
  const Icon = isError ? XCircle : CheckCircle2;

  return (
    <div
      role={isError ? "alert" : "status"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`toast-in pointer-events-auto flex w-80 max-w-[calc(100vw-2rem)] items-start gap-2.5 rounded-card border border-hairline bg-card px-4 py-3 text-sm text-ink shadow-float motion-reduce:animate-none`}
    >
      <Icon aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${isError ? "text-rose-500" : "text-stats-success"}`} />
      <span className="min-w-0 flex-1 break-words">{toast.message}</span>
      {toast.action ? (
        <a href={toast.action.href} className="shrink-0 rounded-control px-1.5 py-0.5 text-primary underline underline-offset-2 hover:cursor-pointer">
          {toast.action.label}
        </a>
      ) : null}
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={t.close}
        className="shrink-0 rounded-control p-0.5 text-ink-3 opacity-70 hover:cursor-pointer hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((x) => x.id !== id)), []);
  const push = useCallback((kind: ToastKind, message: string, action?: ToastAction) => {
    const id = nextId.current++;
    setToasts((list) => [...list, { id, kind, message, action }].slice(-MAX_VISIBLE));
  }, []);

  const api = useMemo<ToastApi>(
    () => ({ success: (m, action) => push("success", m, action), error: (m) => push("error", m) }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-4 end-4 z-[60] flex flex-col gap-2">
        {toasts.map((x) => (
          <ToastCard key={x.id} toast={x} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
