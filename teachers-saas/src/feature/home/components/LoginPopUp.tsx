"use client";

import { useState } from "react";
import { loginStudent } from "../services/loginService";
import PrimaryButton from "@/core/components/primarybutton";
import BlockedAccountPopup from "@/core/components/BlockedAccountPopup";
import { errorCode } from "@/feature/student/student_home/services/assessmentService";
import arabic from "@/i18n/dictionaries/ar.json";
import english from "@/i18n/dictionaries/en.json";
import { GraduationCap, Lock, LogInIcon, Phone, X } from "lucide-react";




export default function LoginPopUp({ locale }: { locale: "en" | "ar" }) {
    const t = locale === "ar" ? arabic : english;
        const [phoneNumber, setPhoneNumber] = useState("");
    const [password, setPassword] = useState("");
    const [validationError, setValidationError] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [blocked, setBlocked] = useState(false);
    const usernameLabel = t.login.phoneNumber;

    return (
        <div id="LoginPopUp" className="fixed inset-0 z-50 flex h-screen w-screen items-center justify-center text-slate-400 placeholder:text-slate-400">
            <div className="login-backdrop bg-black/50 absolute z-10 w-full h-full"></div>

            {blocked ? <BlockedAccountPopup open onClose={() => document.getElementById("LoginPopUp")?.remove()} /> : null}

            <div className={`login-card relative z-20 flex w-[calc(100vw-2rem)] max-w-md flex-col gap-5 rounded-card bg-white p-6 sm:max-w-lg ${blocked ? "hidden" : ""}`}>

                <div className="flex flex-row items-center justify-between">
                    <div className="flex flex-row gap-4">
                        <div className="p-2 bg-primary rounded-xl">
                            <GraduationCap className='text-white' />
                        </div>
                        <div className='flex flex-col items-start'>
                            <p className='text-black font-medium'>{t.header.teacherName}</p>
                            <p className='text-xs'>{t.header.tagline}</p>
                        </div>
                    </div>
                    <X className="cursor-pointer"
                        onClick={() => document.getElementById("LoginPopUp")?.remove()} />
                </div>

                <form
                    className="flex flex-col gap-5"
                    noValidate
                    onSubmit={async (e) => {
                        e.preventDefault();
                        if (loading) return;
                        if (!phoneNumber.trim() || !password.trim()) {
                            setValidationError(true);
                            return;
                        }

                        setValidationError(false);
                        setError("");
                        setLoading(true);
                        try {
                            const user = await loginStudent(phoneNumber, password);
                            window.location.href = `/${locale}/student/${encodeURIComponent(user.id)}/home/lessons`;
                        } catch (e) {
                            if (errorCode(e) === "ACCOUNT_BLOCKED") {
                                setBlocked(true);
                                setLoading(false);
                                return;
                            }
                            setError(e instanceof Error ? e.message : "Login failed");
                            setLoading(false);
                        }
                    }}
                >
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <label htmlFor="phone" className="items-center flex flex-row gap-2 text-sm font-medium text-gray-700">
                            <Phone height={18} />
                            {usernameLabel}
                        </label>
                        <input
                            id="phone"
                            type="tel"
                            name="phone"
                            placeholder={usernameLabel}
                            autoComplete="tel"
                            value={phoneNumber}
                            onChange={(event) => setPhoneNumber(event.target.value)}
                            className="rounded-xl border border-gray-200 p-3 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="password" className="items-center flex flex-row gap-2 text-sm font-medium text-gray-700">
                            <Lock height={18} />
                            {t.login.password}
                        </label>
                        <input
                            id="password"
                            type="password"
                            name="password"
                            placeholder={t.login.password}
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            className="rounded-xl border border-gray-200 p-3 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                        />
                    </div>
                </div>

                <PrimaryButton
                    className="bg-primary hover:bg-primary-dark transition-transform"
                    preicon={LogInIcon}
                    title={t.login.loginAsStudent}
                />
                </form>
                {error && (
                    <p role="alert" className="text-sm text-red-600">{error}</p>
                )}
                {validationError && (
                    <p role="alert" className="text-sm text-red-600">
                        {t.login.missingFields}
                    </p>
                )}

            </div>


        </div>
    );
}
