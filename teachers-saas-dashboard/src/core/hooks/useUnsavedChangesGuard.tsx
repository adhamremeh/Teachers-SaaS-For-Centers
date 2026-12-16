"use client";

import { useEffect, useState, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import AdminModal from "@/core/components/AdminModal";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import { useTranslations } from "@/i18n/use-translations";

/**
 * Warns before leaving while `dirty`: native prompt on reload/close, and a confirm dialog for in-app
 * link clicks. Render the returned element once in the page.
 */
export function useUnsavedChangesGuard(dirty: boolean): ReactElement {
  const t = useTranslations().common;
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      e.preventDefault();
      e.stopPropagation();
      setPending(`${url.pathname}${url.search}${url.hash}`);
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  const close = () => setPending(null);
  return (
    <AdminModal open={pending !== null} onClose={close} title={t.unsavedTitle} maxWidthClass="max-w-md">
      <div className="flex flex-col gap-5">
        <p className="text-sm text-slate-600 dark:text-slate-300">{t.unsavedBody}</p>
        <div className="flex justify-end gap-2">
          <SecondaryButton title={t.stay} fontsize="text-xs" py="py-2.5" px="px-4" onClick={close} />
          <PrimaryButton
            title={t.leave}
            fontsize="text-xs"
            py="py-2.5"
            px="px-5"
            onClick={() => {
              const target = pending;
              setPending(null);
              if (target) router.push(target);
            }}
          />
        </div>
      </div>
    </AdminModal>
  );
}
