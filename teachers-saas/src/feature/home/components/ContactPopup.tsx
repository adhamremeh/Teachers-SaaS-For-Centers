"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Phone, X } from "lucide-react";
import { TEACHER_PHONE } from "@/core/constants";
import { useTranslations } from "@/i18n/use-translations";

export default function ContactPopup({ onClose }: { onClose: () => void }) {
    const t = useTranslations().teacher;

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [onClose]);

    // Portal to <body> so no transformed/animated ancestor can break position: fixed.
    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="login-backdrop absolute inset-0 bg-black/50" onClick={onClose} />
            <div role="dialog" aria-modal="true" aria-labelledby="contact-title" className="login-card relative flex w-full max-w-sm flex-col items-center gap-4 rounded-card bg-white p-6 text-center dark:bg-slate-900">
                <button type="button" onClick={onClose} aria-label={t.close} className="absolute end-3 top-3 rounded-lg p-1 text-slate-400 hover:cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800">
                    <X className="h-5 w-5" />
                </button>
                <div className="rounded-card bg-primary p-3 text-white"><Phone className="h-6 w-6" /></div>
                <h2 id="contact-title" className="text-lg font-medium text-slate-900 dark:text-white">{t.contactTitle}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.contactBody}</p>
                <p dir="ltr" className="text-2xl font-medium text-slate-900 dark:text-white">{TEACHER_PHONE}</p>
                <a
                    href={`tel:${TEACHER_PHONE.replace(/[^\d+]/g, "")}`}
                    autoFocus
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-white transition-transform hover:cursor-pointer hover:bg-primary-dark active:scale-95"
                >
                    <Phone className="h-4 w-4" />
                    {t.call}
                </a>
            </div>
        </div>,
        document.body,
    );
}
