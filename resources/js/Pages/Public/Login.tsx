import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import DebouncedPrefetchLink from '@/Components/DebouncedPrefetchLink';
import NeoCard from '@/Components/UI/NeoCard';
import NeoButton from '@/Components/UI/NeoButton';
import { PwaInstallButton } from '@/Components/UI/PwaInstallPrompt';
import { ArrowLeft, Info, AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { PageProps } from '@/types';

export default function Login() {
    const { flash } = usePage<PageProps>().props;

    const flashError = flash?.error;
    const flashSuccess = flash?.success;
    const flashInfo = flash?.info;

    return (
        <div className="min-h-screen bg-[#FAF8F4] flex flex-col justify-center items-center p-4 font-sans relative overflow-hidden select-none">
            <Head title="Masuk ke Aksara" />

            {/* Decorative background shapes */}
            <div className="absolute top-12 -left-12 w-44 h-44 rounded-3xl bg-[#FFE066] border-[1.5px] border-neutral-900 shadow-[4px_4px_0px_0px_rgba(23,23,23,1)] rotate-12 hidden md:block -z-0 opacity-70 pointer-events-none" />
            <div className="absolute bottom-12 -right-12 w-48 h-48 rounded-3xl bg-[#D7CCFA] border-[1.5px] border-neutral-900 shadow-[4px_4px_0px_0px_rgba(23,23,23,1)] -rotate-12 hidden md:block -z-0 opacity-70 pointer-events-none" />

            <div className="w-full max-w-lg relative z-10">
                {/* Back Link */}
                <div className="mb-4">
                    <DebouncedPrefetchLink
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs font-bold font-heading text-neutral-900 bg-white hover:bg-[#FFE066] px-3 py-1.5 rounded-xl border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] active:translate-x-0.5 active:translate-y-0.5 transition-all"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Kembali ke Beranda
                    </DebouncedPrefetchLink>
                </div>

                <NeoCard color="bg-white" shadowSize="lg" className="p-6 sm:p-8">
                    {/* Header Logo & Brand */}
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-neutral-900 border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center mx-auto mb-3 p-1.5 overflow-hidden">
                            <img src="/logo.png" alt="Aksara" className="w-full h-full object-contain" />
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-tight text-neutral-900">
                            Masuk ke Aksara
                        </h1>
                        <p className="text-xs sm:text-sm text-neutral-600 font-medium mt-1">
                            Akses ruang kerja dan catatan Anda dengan aman.
                        </p>
                    </div>

                    {/* Alert Notifications */}
                    {flashError && (
                        <div className="mb-5 p-3.5 rounded-xl bg-[#FFEAEA] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] text-left flex items-start gap-3">
                            <div className="w-7 h-7 rounded-lg bg-[#FF7E7E] border border-neutral-900 flex items-center justify-center shrink-0 mt-0.5">
                                <AlertTriangle className="w-4 h-4 text-neutral-900" />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-heading font-bold text-xs text-neutral-900">
                                    Terjadi Kesalahan
                                </h4>
                                <p className="text-xs font-medium text-neutral-800 mt-0.5 leading-snug">
                                    {flashError}
                                </p>
                            </div>
                        </div>
                    )}

                    {flashSuccess && (
                        <div className="mb-5 p-3.5 rounded-xl bg-[#E9F9EE] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] text-left flex items-start gap-3">
                            <div className="w-7 h-7 rounded-lg bg-[#8CE0A4] border border-neutral-900 flex items-center justify-center shrink-0 mt-0.5">
                                <CheckCircle2 className="w-4 h-4 text-neutral-900" />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-heading font-bold text-xs text-neutral-900">
                                    Berhasil
                                </h4>
                                <p className="text-xs font-medium text-neutral-800 mt-0.5 leading-snug">
                                    {flashSuccess}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* High-Priority Info Banner */}
                    <div className="mb-6 p-4 rounded-xl bg-[#E8F4FE] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] text-left flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#7CE0F4] border border-neutral-900 flex items-center justify-center shrink-0 mt-0.5">
                            <Info className="w-4 h-4 text-neutral-900" />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-heading font-bold text-xs sm:text-sm text-neutral-900">
                                Akses Masuk Diperlukan
                            </h4>
                            <p className="text-xs sm:text-sm font-medium text-neutral-700 mt-1 leading-snug">
                                {flashInfo ||
                                    'Anda harus masuk terlebih dahulu untuk mengakses halaman yang dibagikan. Silakan klik tombol di bawah untuk masuk dengan Google.'}
                            </p>
                        </div>
                    </div>

                    {/* Big Google Login Button */}
                    <div className="space-y-3">
                        <a href="/auth/google/redirect" className="block w-full">
                            <NeoButton
                                variant="yellow"
                                size="lg"
                                className="w-full text-base sm:text-lg flex items-center justify-center gap-3 py-3.5 cursor-pointer"
                            >
                                <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24">
                                    <path
                                        fill="#4285F4"
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                                    />
                                    <path
                                        fill="#EA4335"
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                                    />
                                </svg>
                                <span className="font-heading font-black tracking-tight uppercase text-black">
                                    Masuk dengan Google
                                </span>
                            </NeoButton>
                        </a>
                        <p className="text-center text-[11px] text-neutral-500 font-bold uppercase tracking-wider flex items-center justify-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                            Sesi tersimpan aman &bull; langsung masuk ke Ruang Kerja
                        </p>

                        <PwaInstallButton
                            variant="mint"
                            size="md"
                            label="Install Aplikasi"
                            className="w-full justify-center"
                        />
                    </div>
                </NeoCard>

                <p className="text-center text-xs font-medium text-neutral-500 mt-6 font-mono">
                    Aksara &copy; {new Date().getFullYear()} &bull; Soft Neo-Brutalism Workspace
                </p>
            </div>
        </div>
    );
}
