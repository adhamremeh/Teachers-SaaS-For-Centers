"use client";

import { useEffect, useState } from "react";
import arabic from "@/i18n/dictionaries/ar.json";
import english from "@/i18n/dictionaries/en.json";

/**
 * "Account blocked" modal. Opens when `open` is set, or on mount when an API call
 * flagged the session (sessionStorage.accountBlocked). Uses no Next hooks, so it also
 * works inside the login popup's separate React root.
 */
export default function BlockedAccountPopup({ open = false, onClose }: { open?: boolean; onClose?: () => void }) {
    const [flagged, setFlagged] = useState(false);

    useEffect(() => {
        if (sessionStorage.getItem("accountBlocked") === "1") setFlagged(true);
    }, []);

    if (!open && !flagged) return null;

    const locale = window.location.pathname.split("/")[1] === "ar" ? "ar" : "en";
    const t = (locale === "ar" ? arabic : english).blocked;

    function close() {
        sessionStorage.removeItem("accountBlocked");
        setFlagged(false);
        onClose?.();
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={t.title} dir={locale === "ar" ? "rtl" : "ltr"}>
            <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
            <div className="relative z-10 w-full max-w-sm rounded-panel border border-hairline bg-card p-6 text-center shadow-float">
                <h2 className="text-lg font-medium text-ink">{t.title}</h2>
                <p className="mt-2 text-sm text-ink-2">{t.message}</p>
                <button type="button" onClick={close} className="mt-5 rounded-control bg-primary px-6 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:cursor-pointer hover:bg-primary-dark">
                    {t.ok}
                </button>
            </div>
        </div>
    );
}
