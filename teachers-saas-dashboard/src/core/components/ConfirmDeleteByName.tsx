"use client";

import { useId, useState } from "react";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import { useTranslations } from "@/i18n/use-translations";

/** Cancel / Delete row for cascading deletes: Delete stays disabled until the name is typed (trimmed, case-insensitive). */
export default function ConfirmDeleteByName({
  name,
  acceptedNames = [],
  busy,
  onCancel,
  onConfirm,
}: {
  name: string;
  acceptedNames?: string[];
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const t = useTranslations().common;
  const id = useId();
  const [text, setText] = useState("");
  const norm = (v: string) => v.trim().toLowerCase();
  const matches = [name, ...acceptedNames].some((n) => norm(n) === norm(text));

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-xs font-medium text-ink-2">
          {t.typeToConfirm.replace("{name}", name)}
        </label>
        <input
          id={id}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoComplete="off"
          className="h-10 rounded-control border border-hairline-strong bg-raised px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:bg-card focus-visible:ring-2 focus-visible:ring-primary/30"
        />
      </div>
      <div className="flex justify-end gap-2">
        <SecondaryButton title={t.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={onCancel} />
        <PrimaryButton
          disabled={busy || !matches}
          className="bg-rose-600 hover:bg-rose-700"
          title={busy ? t.deleting : t.delete}
          fontsize="text-xs"
          py="py-2"
          px="px-4"
          onClick={onConfirm}
        />
      </div>
    </>
  );
}
