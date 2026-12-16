"use client";

import { Book, ClipboardCheck, MessageSquareText } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "@/i18n/use-translations";
import ContactPopup from "./ContactPopup";

type MissionVisionCardProps = {
    icon: React.ReactNode;
    title: string;
    subtitle: string;
};


export default function TeacherBioCard() {
    const t = useTranslations();
    const [contactOpen, setContactOpen] = useState(false);

    return (
        <div className="flex w-[calc(100vw-2rem)] max-w-6xl flex-col items-stretch gap-6
        rounded-card border border-hairline bg-surface px-4 py-5 text-start
        ease-in-out duration-200 sm:w-[min(90vw,72rem)] sm:flex-row sm:items-start sm:gap-8 sm:px-6 sm:py-6">

            <div className="flex flex-col items-center justify-center gap-4
            sm:w-56 sm:shrink-0 sm:items-start">
                <img
                    src="/professor_pic.png"
                    alt={t.home.profileAlt}
                    className="w-36 rounded-xl border-4 border-primary-bg-alt bg-gray-200 px-1 pt-2"
                />
                <div className="text-center sm:text-left">
                    <h2 className="text-black font-medium">{t.header.teacherName}</h2>
                    <p className="text-primary/71 font-semibold text-xs">{t.teacher.title}</p>
                </div>
                <button type="button" onClick={() => setContactOpen(true)} className="w-full rounded-card bg-primary px-6 py-2
                text-sm font-semibold text-white hover:cursor-pointer hover:bg-primary-dark sm:w-auto sm:px-8">
                    {t.teacher.takeCourse}
                </button>
            </div>

            <div className="flex min-w-0 flex-col items-start justify-center gap-6">
                <p className="w-full text-slate-500">
                    {t.teacher.bio}
                </p>

                <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                    <MissionVisionCard icon={<Book />} title={t.teacher.approachTitle} subtitle={t.teacher.approachDescription} />
                    <MissionVisionCard icon={<ClipboardCheck />} title={t.teacher.practiceTitle} subtitle={t.teacher.practiceDescription} />
                    <MissionVisionCard icon={<MessageSquareText />} title={t.teacher.feedbackTitle} subtitle={t.teacher.feedbackDescription} />
                </div>

            </div>

            {contactOpen ? <ContactPopup onClose={() => setContactOpen(false)} /> : null}
        </div>
    );
}



//  <h2 className="text-black font-medium">{title}</h2>
//  <p className="text-slate-400 font-semibold text-xs">{subtitle}</p>


function MissionVisionCard({ icon, title, subtitle }: MissionVisionCardProps) {
    return (
        <div className="flex w-full min-w-0 flex-col items-start justify-center gap-4
        rounded-card border border-hairline bg-white px-5 py-5 text-start sm:px-6 sm:py-6
        ease-in-out duration-200">
            <div className="text-primary bg-primary-bg p-2 rounded-xl">{icon}</div>

            <div className="flex flex-col gap-1 mb-2.5">
                <h2 className="text-black font-medium">{title}</h2>
                <p className="text-slate-400 font-semibold text-xs">{subtitle}</p>
            </div>

        </div>
    );
}
