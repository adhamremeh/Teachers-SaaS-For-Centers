"use client";

import { createElement } from "react";
import { createRoot } from "react-dom/client";
import LoginPopUp from "../components/LoginPopUp";

export default function showLogin(): void {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const locale = document.documentElement.lang === "ar" ? "ar" : "en";
  createRoot(container).render(createElement(LoginPopUp, { locale }));
}
