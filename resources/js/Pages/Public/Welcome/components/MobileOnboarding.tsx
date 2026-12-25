import React, { useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import NeoButton from '@/Components/UI/NeoButton';
import { PwaInstallButton } from '@/Components/UI/PwaInstallPrompt';
import {
    FolderKanban,
    CheckSquare,
    PenTool,
    Paperclip,
    Users,
    Bell,
    ArrowRight,
    ChevronLeft,
    Sparkles,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Info,
    BookOpen,
} from 'lucide-react';
import { User } from '@/types';

interface MobileOnboardingProps {
    user: User | null;
    flashError?: string | null;
    flashSuccess?: string | null;
    flashInfo?: string | null;
}

const SLIDES = [
    {
        id: 'workspace',
        badge: '01 • Ruang Kerja Rapi',
        accentBg: 'bg-[#FFE066]',
        cardBg: 'bg-[#FFF9DC]',
        title: 'Catatan Terstruktur Tanpa Ribet',
        description:
            'Pisahkan catatan kuliah, proyek kerja, dan jurnal pribadi ke dalam Ruang Kerja serta Grup Topik yang mudah dicari.',
    },
    {
        id: 'editor',
        badge: '02 • Editor Lengkap',
        accentBg: 'bg-[#C5F0D5]',
        cardBg: 'bg-[#ECFDF3]',
        title: 'Teks, Checklist, Sketsa & Tugas',
        description:
            'Satu catatan bisa menampung teks kaya, checklist tugas interaktif, kanvas sketsa, hingga pengumpulan file tugas.',
    },
    {
        id: 'collab',
        badge: '03 • Kolaborasi & Aplikasi',
        accentBg: 'bg-[#DECFFF]',
        cardBg: 'bg-[#F5F0FF]',
        title: 'Kolaborasi & Pengingat Real-Time',
        description:
            'Bagikan link secara aman, kelola kolaborator, terima pengingat deadline, dan pasang Aksara di layar utama HP.',
    },
    {
        id: 'start',
        badge: '04 • Siap Mulai',
        accentBg: 'bg-[#C4ECFC]',
        cardBg: 'bg-[#EEF9FF]',
        title: 'Masuk Sekali, Langsung Pakai',
        description:
            'Login cepat dengan akun Google. Sesi tersimpan aman dalam jangka panjang agar Anda langsung masuk ke Ruang Kerja.',
    },
];

export default function MobileOnboarding({
    user,
    flashError,
    flashSuccess,
    flashInfo,
}: MobileOnboardingProps) {
    const [activeSlide, setActiveSlide] = useState(0);
    const touchStartXRef = useRef<number | null>(null);
    const isLastSlide = activeSlide === SLIDES.length - 1;
    const currentSlide = SLIDES[activeSlide];

    const handleNext = () => {
        if (activeSlide < SLIDES.length - 1) {
            setActiveSlide((prev) => prev + 1);
        }
    };

    const handlePrev = () => {
        if (activeSlide > 0) {
            setActiveSlide((prev) => prev - 1);
        }
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartXRef.current = e.touches[0].clientX;
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStartXRef.current === null) return;
        const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (deltaX < -42) {
            handleNext();
        } else if (deltaX > 42) {
            handlePrev();
        }
    };

    return (
        <div className="md:hidden min-h-[100dvh] bg-[#FAF8F4] flex flex-col justify-between px-4 pt-4 pb-6 select-none overflow-x-hidden">
            {/* Top App Onboarding Bar */}
            <header className="flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-neutral-900 border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center p-1.5 shrink-0">
                        <img src="/logo.png" alt="Aksara" className="w-full h-full object-contain" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                            <span className="font-heading font-bold text-base tracking-tight text-neutral-900 leading-none">
                                Aksara
                            </span>
                            <span className="px-1.5 py-0.5 rounded-full bg-[#FFE066] border border-neutral-900 text-[9px] font-heading font-bold text-neutral-900 leading-none">
                                Notes
                            </span>
                        </div>
                        <span className="text-[10px] font-mono text-neutral-500 block mt-0.5 truncate">
                            aksara.barakode.id
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    <PwaInstallButton variant="mint" size="sm" label="Install" />
                    {!isLastSlide && (
                        <button
                            type="button"
                            onClick={() => setActiveSlide(SLIDES.length - 1)}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-heading font-bold text-xs text-neutral-900 cursor-pointer active:translate-x-0.5 active:translate-y-0.5 transition-all"
                        >
                            Lewati
                        </button>
                    )}
                </div>
            </header>

            {/* Optional Flash Messages */}
            {(flashError || flashSuccess || flashInfo) && (
                <div className="mt-3 space-y-2 shrink-0">
                    {flashError && (
                        <div className="p-3 rounded-xl bg-[#FFEAEA] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-start gap-2.5">
                            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            <p className="text-xs font-medium text-neutral-800 leading-snug">{flashError}</p>
                        </div>
                    )}
                    {flashSuccess && (
                        <div className="p-3 rounded-xl bg-[#E9F9EE] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                            <p className="text-xs font-medium text-neutral-800 leading-snug">{flashSuccess}</p>
                        </div>
                    )}
                    {flashInfo && (
                        <div className="p-3 rounded-xl bg-[#E8F4FE] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-start gap-2.5">
                            <Info className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                            <p className="text-xs font-medium text-neutral-800 leading-snug">{flashInfo}</p>
                        </div>
                    )}
                </div>
            )}

            {/* Main Swipeable Onboarding Stage */}
            <div
                className="flex-1 flex flex-col justify-center py-5 min-h-0"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                <div
                    key={currentSlide.id}
                    className={`rounded-3xl border-[1.5px] border-neutral-900 shadow-[5px_5px_0px_0px_rgba(23,23,23,1)] p-5 ${currentSlide.cardBg} aksara-panel-enter`}
                >
                    {/* Step Badge */}
                    <div className="flex items-center justify-between gap-2 mb-4">
                        <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-[1.5px] border-neutral-900 text-[11px] font-heading font-bold text-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)] ${currentSlide.accentBg}`}
                        >
                            <Sparkles className="w-3 h-3" />
                            {currentSlide.badge}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-neutral-500">
                            {activeSlide + 1}/{SLIDES.length}
                        </span>
                    </div>

                    {/* Visual Illustration Stage per Slide */}
                    <div className="bg-white rounded-2xl border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] p-4 mb-5">
                        {currentSlide.id === 'workspace' && (
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FFF3BF] border border-neutral-900">
                                    <div className="flex items-center gap-2">
                                        <div className="w-7 h-7 rounded-lg bg-[#FFE066] border border-neutral-900 flex items-center justify-center">
                                            <FolderKanban className="w-4 h-4 text-neutral-900" />
                                        </div>
                                        <div>
                                            <p className="font-heading font-bold text-xs text-neutral-900 leading-none">
                                                Catatan Kuliah TI
                                            </p>
                                            <p className="text-[10px] text-neutral-600 mt-0.5">4 Topik &bull; 18 Catatan</p>
                                        </div>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-white border border-neutral-900 text-[10px] font-bold">
                                        Aktif
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <div className="p-2.5 rounded-xl bg-[#E8F8EE] border border-neutral-900/30">
                                        <p className="font-heading font-bold text-[11px] text-neutral-900">Algoritma</p>
                                        <p className="text-[10px] text-neutral-600 mt-0.5">6 catatan</p>
                                    </div>
                                    <div className="p-2.5 rounded-xl bg-[#F3EEFF] border border-neutral-900/30">
                                        <p className="font-heading font-bold text-[11px] text-neutral-900">Proyek Tim</p>
                                        <p className="text-[10px] text-neutral-600 mt-0.5">12 catatan</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {currentSlide.id === 'editor' && (
                            <div className="grid grid-cols-2 gap-2.5">
                                <div className="p-3 rounded-xl bg-[#FFF3BF] border border-neutral-900 flex items-center gap-2">
                                    <BookOpen className="w-4 h-4 text-neutral-900 shrink-0" />
                                    <span className="font-heading font-bold text-xs text-neutral-900">Rich Text</span>
                                </div>
                                <div className="p-3 rounded-xl bg-[#C5F0D5] border border-neutral-900 flex items-center gap-2">
                                    <CheckSquare className="w-4 h-4 text-neutral-900 shrink-0" />
                                    <span className="font-heading font-bold text-xs text-neutral-900">Checklist</span>
                                </div>
                                <div className="p-3 rounded-xl bg-[#DECFFF] border border-neutral-900 flex items-center gap-2">
                                    <PenTool className="w-4 h-4 text-neutral-900 shrink-0" />
                                    <span className="font-heading font-bold text-xs text-neutral-900">Sketsa</span>
                                </div>
                                <div className="p-3 rounded-xl bg-[#C4ECFC] border border-neutral-900 flex items-center gap-2">
                                    <Paperclip className="w-4 h-4 text-neutral-900 shrink-0" />
                                    <span className="font-heading font-bold text-xs text-neutral-900">Upload Tugas</span>
                                </div>
                            </div>
                        )}

                        {currentSlide.id === 'collab' && (
                            <div className="space-y-2.5">
                                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F3EEFF] border border-neutral-900">
                                    <div className="w-8 h-8 rounded-lg bg-[#DECFFF] border border-neutral-900 flex items-center justify-center shrink-0">
                                        <Users className="w-4 h-4 text-neutral-900" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-heading font-bold text-xs text-neutral-900">Kolaborator &amp; Share Link</p>
                                        <p className="text-[10px] text-neutral-600 truncate">Atur izin Baca atau Edit dengan fleksibel</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FFEAEA] border border-neutral-900">
                                    <div className="w-8 h-8 rounded-lg bg-[#FFD0D0] border border-neutral-900 flex items-center justify-center shrink-0">
                                        <Bell className="w-4 h-4 text-neutral-900" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-heading font-bold text-xs text-neutral-900">Pengingat Deadline</p>
                                        <p className="text-[10px] text-neutral-600 truncate">Notifikasi otomatis sebelum jatuh tempo</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {currentSlide.id === 'start' && (
                            <div className="text-center py-2 space-y-2.5">
                                <div className="w-14 h-14 rounded-2xl bg-neutral-900 border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center mx-auto p-2">
                                    <img src="/logo.png" alt="Aksara" className="w-full h-full object-contain" />
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F8EE] border border-neutral-900 text-[11px] font-heading font-bold text-neutral-900">
                                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                                    Login tersimpan otomatis &amp; tahan lama
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Slide Copy */}
                    <h1 className="font-heading font-bold text-2xl text-neutral-900 leading-tight tracking-tight mb-2">
                        {currentSlide.title}
                    </h1>
                    <p className="text-xs text-neutral-700 font-medium leading-relaxed">
                        {currentSlide.description}
                    </p>
                </div>
            </div>

            {/* Bottom Controls: Pagination Dots + Primary CTA */}
            <footer className="space-y-4 shrink-0 pb-[env(safe-area-inset-bottom,0px)]">
                {/* Interactive Dot Indicators */}
                <div className="flex items-center justify-center gap-2">
                    {SLIDES.map((slide, idx) => {
                        const isActive = idx === activeSlide;
                        return (
                            <button
                                key={slide.id}
                                type="button"
                                onClick={() => setActiveSlide(idx)}
                                aria-label={`Slide ${idx + 1}`}
                                className={`h-2.5 rounded-full border border-neutral-900 transition-all cursor-pointer ${
                                    isActive ? 'w-7 bg-neutral-900' : 'w-2.5 bg-white hover:bg-neutral-200'
                                }`}
                            />
                        );
                    })}
                </div>

                {/* Action Buttons */}
                {isLastSlide ? (
                    <div className="space-y-2.5">
                        {user ? (
                            <Link href="/app" className="block w-full">
                                <NeoButton variant="yellow" size="lg" className="w-full justify-center text-sm py-3.5">
                                    <span>Buka Ruang Kerja Saya</span>
                                    <ArrowRight className="w-4 h-4" />
                                </NeoButton>
                            </Link>
                        ) : (
                            <a href="/auth/google/redirect" className="block w-full">
                                <NeoButton variant="yellow" size="lg" className="w-full justify-center text-sm py-3.5">
                                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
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
                                    <span>Masuk dengan Google</span>
                                </NeoButton>
                            </a>
                        )}

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handlePrev}
                                className="px-3.5 py-2.5 rounded-xl bg-white border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-heading font-bold text-xs text-neutral-900 flex items-center gap-1 cursor-pointer"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                Kembali
                            </button>
                            <div className="flex-1">
                                <PwaInstallButton
                                    variant="mint"
                                    size="md"
                                    label="Install Aplikasi"
                                    className="w-full justify-center py-2.5"
                                />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-2.5">
                        <div className="flex items-center gap-2.5">
                            {activeSlide > 0 && (
                                <button
                                    type="button"
                                    onClick={handlePrev}
                                    className="p-3 rounded-xl bg-white border-[1.5px] border-neutral-900 shadow-[2.5px_2.5px_0px_0px_rgba(23,23,23,1)] text-neutral-900 cursor-pointer active:translate-x-0.5 active:translate-y-0.5 transition-all"
                                    aria-label="Sebelumnya"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                            )}
                            <NeoButton
                                type="button"
                                variant="yellow"
                                size="lg"
                                onClick={handleNext}
                                className="flex-1 justify-center text-sm py-3.5"
                            >
                                <span>Lanjut</span>
                                <ArrowRight className="w-4 h-4" />
                            </NeoButton>
                        </div>

                        {user ? (
                            <Link
                                href="/app"
                                className="block text-center text-xs font-heading font-bold text-neutral-700 underline underline-offset-2 py-1"
                            >
                                Langsung buka Ruang Kerja saya &rarr;
                            </Link>
                        ) : (
                            <a
                                href="/auth/google/redirect"
                                className="block text-center text-xs font-heading font-bold text-neutral-700 underline underline-offset-2 py-1"
                            >
                                Sudah punya akun? Masuk langsung dengan Google
                            </a>
                        )}
                    </div>
                )}
            </footer>
        </div>
    );
}
