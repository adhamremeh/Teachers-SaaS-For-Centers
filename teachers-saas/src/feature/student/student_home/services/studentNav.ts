"use client";

import { usePathname, useRouter } from "next/navigation";
import { navigate } from "@/core/services/navigate";

/** Client-side navigation from a student home tab (`/<locale>/student/<id>/home/<tab>`) to `/<kind>/<id>`. */
export function useGoTo() {
  const router = useRouter();
  const pathname = usePathname();
  return (kind: "lesson" | "homework" | "quiz", id: string) => {
    const seg = pathname.split("/").filter(Boolean);
    navigate(router, `/${[...seg.slice(0, -2), kind, encodeURIComponent(id)].join("/")}`);
  };
}
