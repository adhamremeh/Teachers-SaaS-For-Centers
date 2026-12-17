"use client";

import Footer from "@/core/components/footer";
import Header from "@/core/components/header";
import Waves from "@/feature/home/components/waves";
import { Award, LogIn, TrendingUp, Users } from "lucide-react";
import StatisticsCard from "../components/statisticsCard";
import TeacherBioCard from "../components/aboutTeacherCard";
import showLogin from "../services/showLogin";
import PrimaryButton from "@/core/components/primarybutton";
import BlockedAccountPopup from "@/core/components/BlockedAccountPopup";
import { useTranslations } from "@/i18n/use-translations";
import Reveal from "@/core/components/Reveal";
import ParallaxImage from "../components/ParallaxImage";
import HeroFloaters from "../components/HeroFloaters";
import TestimonialsSection from "../components/TestimonialsSection";




export default function HomePage() {
  const t = useTranslations();

  return (
    <main className="flex min-h-screen flex-col items-center overflow-x-hidden">

      <Header isHome={true} />
      <BlockedAccountPopup />

      <div className="flex w-full flex-col items-center gap-4 px-4 py-8 text-center sm:px-8 sm:py-10 lg:px-10">

        <div className="relative flex w-full flex-col items-center gap-4">
        <HeroFloaters />

        <Reveal className="relative flex flex-col justify-center items-center gap-4">
          <div className="border border-hairline bg-card text-ink-2 shadow-xs
        flex flex-row gap-3 px-4 py-1 justify-center items-center rounded-panel text-sm font-medium">
            {t.home.badge}
          </div>

          <h1 className="text-3xl font-medium text-slate-900 sm:text-4xl md:text-5xl dark:text-white">
            {t.home.headline}
            <br />
            <span className="text-primary">
              {t.home.headlineAccent}
            </span>
          </h1>

          <p className="w-full max-w-2xl text-base text-slate-500 sm:text-lg dark:text-slate-400">
            {t.home.intro}
          </p>

          <div className="text-slate-500 text-xs">
            {t.home.studentCount}
          </div>
        </Reveal>

        <div className="relative sm:hidden">
          <PrimaryButton onClick={() => showLogin()}
            preicon={LogIn} title={t.header.studentLogin} fontsize="text-sm" py="py-1.5" />
        </div>

        <div className="relative flex w-full flex-col items-center justify-center mb-24 sm:mb-40">
          <div className="relative z-10">
          <ParallaxImage>
            <img
              src="/center_logo.svg"
              alt={t.home.profileAlt}
              className="w-64 max-w-full sm:w-80 md:w-110"
            />
          </ParallaxImage>
          </div>

          <Waves height="h-20 sm:h-34" className="top-full" />

        </div>
        </div>

        <Reveal id="about-teacher" className="mt-20 flex w-full flex-col items-center justify-center gap-3 sm:mt-28 md:mt-36">
          <div className="border border-hairline bg-card text-ink-2 shadow-xs 
            px-4 py-1 justify-center items-center rounded-panel text-sm font-medium">
            {t.home.teacherBioBadge}
          </div>

          <h2 className="text-3xl font-medium text-slate-900 sm:text-4xl dark:text-white">
            {t.home.aboutTeacherTitle}
          </h2>

          <p className="mb-6 w-full max-w-2xl text-base text-slate-500 sm:mb-8 sm:text-lg dark:text-slate-400">
            {t.home.teacherBioIntro}
          </p>

          <div className="w-full max-w-full overflow-x-auto pb-3">
            <div className="mx-auto w-max">
              <TeacherBioCard />
            </div>
          </div>

        </Reveal>

        <div className="my-12 w-full border-t-2 border-hairline sm:my-18 sm:w-[80vw]"></div>


        <Reveal id="statistics" className="flex w-full flex-col items-center justify-center gap-3">
          <div className="border border-hairline bg-card text-ink-2 shadow-xs 
            px-4 py-1 justify-center items-center rounded-panel text-sm font-medium">
            {t.home.metricsBadge}
          </div>

          <h2 className="text-3xl font-medium text-slate-900 sm:text-4xl dark:text-white">
            {t.home.statisticsTitle}
          </h2>

          <p className="mb-6 w-full max-w-2xl text-base text-slate-500 sm:mb-8 sm:text-lg dark:text-slate-400">
            {t.home.statisticsIntro}
          </p>

          <div className="grid w-full max-w-6xl grid-cols-1 justify-items-center gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8 [&>*]:w-full">
            <StatisticsCard
              icon={<Award />}
              number="12+"
              index={0}
              metric={t.statistics.experienceMetric}
              title={t.statistics.experienceTitle}
              subtitle={t.statistics.experienceDescription}
              goodfact={t.statistics.mentorFact}
            />
            <StatisticsCard
              icon={<Users />}
              number="2500+"
              index={1}
              metric={t.statistics.studentsMetric}
              title={t.statistics.studentsTitle}
              subtitle={t.statistics.studentsDescription}
              goodfact={t.statistics.mentorFact}
            />
            <StatisticsCard
              icon={<TrendingUp />}
              number="98%"
              index={2}
              metric={t.statistics.passRateMetric}
              title={t.statistics.passRateTitle}
              subtitle={t.statistics.passRateDescription}
              goodfact={t.statistics.mentorFact}
            />
          </div>

        </Reveal>

        <TestimonialsSection />

      </div>

      <Footer isHome={true} />

    </main>
  );
}


