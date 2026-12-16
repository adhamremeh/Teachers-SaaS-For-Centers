"use client";

import { X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "@/i18n/use-translations";

type AdminModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  /** When true, Esc / backdrop / X ask before discarding. */
  dirty?: boolean;
};

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Open modals, topmost last: Escape/Tab act on the top one, scroll lock lifts with the last.
const openStack: string[] = [];
let savedOverflow = "";
const noopSubscribe = () => () => {};

const ModalDirtyContext = createContext<(dirty: boolean) => void>(() => {});

/** Call from a form rendered inside AdminModal to mark it dirty (Esc / backdrop / X then ask first). */
export function useModalDirty(dirty: boolean) {
  const setDirty = useContext(ModalDirtyContext);
  useEffect(() => {
    setDirty(dirty);
    return () => setDirty(false);
  }, [dirty, setDirty]);
}

export default function AdminModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-lg",
  dirty = false,
}: AdminModalProps) {
  const t = useTranslations().common;
  const titleId = useId();
  // Portal needs document.body: false on the server and during hydration.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [confirming, setConfirming] = useState(false);
  const dirtyRef = useRef(dirty);
  const formDirtyRef = useRef(false);
  const setFormDirty = useMemo(() => (v: boolean) => { formDirtyRef.current = v; }, []);
  const closeRef = useRef(onClose);
  useEffect(() => {
    dirtyRef.current = dirty;
    closeRef.current = onClose;
  });

  const requestClose = useCallback(() => {
    if (dirtyRef.current || formDirtyRef.current) setConfirming(true);
    else closeRef.current();
  }, []);

  // Focus first field on open, restore focus to the opener on close, lock body scroll.
  useEffect(() => {
    if (!open || !mounted) return;
    const opener = document.activeElement as HTMLElement | null;
    if (openStack.length === 0) savedOverflow = document.body.style.overflow;
    openStack.push(titleId);
    document.body.style.overflow = "hidden";
    const body = bodyRef.current;
    (body?.querySelector<HTMLElement>("[autofocus], [data-autofocus]") ?? body?.querySelector<HTMLElement>(FOCUSABLE))?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (openStack[openStack.length - 1] !== titleId) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        requestClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = !!panelRef.current?.contains(active);
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      openStack.splice(openStack.indexOf(titleId), 1);
      if (openStack.length === 0) document.body.style.overflow = savedOverflow;
      setConfirming(false);
      opener?.focus?.();
    };
  }, [open, mounted, requestClose, titleId]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="fixed inset-0 bg-black/40"
        onClick={requestClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        className={`relative z-10 flex max-h-[90vh] max-h-[90dvh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-panel border border-hairline bg-card shadow-float`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-6 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-medium text-ink">{title}</h2>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-ink-2">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={requestClose}
            className="rounded-control p-1.5 text-ink-3 transition-colors hover:cursor-pointer hover:bg-raised hover:text-ink"
            aria-label={t.closeModal}
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <div ref={bodyRef} className="overflow-y-auto px-6 py-5 text-ink">
          <ModalDirtyContext.Provider value={setFormDirty}>{children}</ModalDirtyContext.Provider>
        </div>

        {confirming ? (
          <div
            role="alertdialog"
            aria-label={t.discardChanges}
            className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-sunken px-6 py-3 text-sm text-ink"
          >
            <span>{t.discardChanges}</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                ref={(el) => el?.focus()}
                className="rounded-control border border-hairline-strong bg-card px-3 py-1.5 text-xs font-medium hover:cursor-pointer hover:bg-raised"
              >
                {t.keepEditing}
              </button>
              <button
                type="button"
                onClick={() => onClose()}
                className="rounded-control bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:cursor-pointer hover:bg-rose-700"
              >
                {t.discard}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
