"use client";

import { useEffect, useState } from "react";
import { loadCurrentUser, type AuthUser } from "@/feature/login/services/loginService";

/** The logged-in dashboard user (null until loaded or when signed out). */
export function useCurrentUser(): AuthUser | null {
  const [user, setUser] = useState<AuthUser | null>(null);
  useEffect(() => {
    let alive = true;
    void loadCurrentUser().then((u) => {
      if (alive) setUser(u);
    });
    return () => {
      alive = false;
    };
  }, []);
  return user;
}
