"use client";

import { useCallback, useEffect, useState } from "react";
import { Layers, Settings, UserCog } from "lucide-react";
import type { Course, Level } from "@/core/models/types";
import { ApiClientError } from "@/core/services/api";
import { useTranslations } from "@/i18n/use-translations";
import { fetchAdminCourses, fetchLevels } from "../services/adminHomeService";
import AccountSection from "./settings/AccountSection";
import LevelsSection from "./settings/LevelsSection";

type SettingsSection = "levels" | "account";

/** Levels are managed by the center only; teachers and assistants get their account settings. */
export default function AdminSettingsTab({ isCenter }: { isCenter: boolean }) {
  const t = useTranslations();
  const [activeSection, setActiveSection] = useState<SettingsSection>(isCenter ? "levels" : "account");

  const [levels, setLevels] = useState<Level[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSettingsData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [levelsRes, coursesRes] = await Promise.all([
        fetchLevels(),
        // The center has no course access; LevelsSection then shows no per-level course counts.
        isCenter ? { data: [] as Course[] } : fetchAdminCourses({ limit: 100 }).catch(() => ({ data: [] as Course[] })),
      ]);
      setLevels(levelsRes.data || []);
      setCourses(coursesRes.data || []);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load levels");
    } finally {
      setLoading(false);
    }
  }, [isCenter]);

  useEffect(() => {
    loadSettingsData();
  }, [loadSettingsData]);

  const sidebarItems: {
    key: SettingsSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    ...(isCenter ? [{ key: "levels" as const, label: t.admin.settings.title, icon: Layers, badge: levels.length }] : []),
    { key: "account", label: `${t.admin.settings.profileTitle} & ${t.admin.settings.securityTitle}`, icon: UserCog },
  ];

  return (
    <section className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Left Sidebar Navigation */}
      <aside className="lg:col-span-3">
        <div className="flex flex-col gap-1.5 rounded-panel border border-hairline bg-white p-3 shadow-card dark:border-hairline dark:bg-slate-900">
          <div className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-400">
            <Settings className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
            <span>{t.admin.tabs.settings}</span>
          </div>

          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveSection(item.key)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-start text-xs font-medium transition-colors duration-200 hover:cursor-pointer ${
                  active
                    ? "bg-primary text-white"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined ? (
                  <span
                    className={`bidi-numeric rounded-full px-2 py-0.5 text-xs font-medium ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-primary-light text-primary-dark dark:bg-primary/20 dark:text-blue-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right Content Area. Sections stay mounted so unsaved form input survives tab switches. */}
      <div className="flex flex-col gap-6 lg:col-span-9">
        {isCenter ? (
          <div hidden={activeSection !== "levels"}>
            <LevelsSection levels={levels} courses={courses} loading={loading} error={error} onReload={loadSettingsData} />
          </div>
        ) : null}
        <div hidden={activeSection !== "account"}>
          <AccountSection />
        </div>
      </div>
    </section>
  );
}
