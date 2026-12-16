"use client";

import { useState } from "react";
import { useTranslations } from "@/i18n/use-translations";
import ContactPopup from "./ContactPopup";

/** "Contact teacher" link-button that opens the contact popup. */
export default function ContactTeacherButton({ className = "" }: { className?: string }) {
    const t = useTranslations();
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(true)} className={`hover:cursor-pointer ${className}`}>
                {t.header.contactTeacher}
            </button>
            {open ? <ContactPopup onClose={() => setOpen(false)} /> : null}
        </>
    );
}
