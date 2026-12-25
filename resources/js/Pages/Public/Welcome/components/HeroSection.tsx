import React from 'react';
import NeoButton from '@/Components/UI/NeoButton';
import { NeoBadge } from '@/Components/UI/NeoInput';
import { PwaInstallButton } from '@/Components/UI/PwaInstallPrompt';
import { Sparkles, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

interface HeroSectionProps {
    flashError?: string | null;
    flashSuccess?: string | null;
    flashInfo?: string | null;
}

export default function HeroSection({ flashError, flashSuccess, flashInfo }: HeroSectionProps) {
    return (
        <section className="relative border-b-[1.5px] border-neutral-900 bg-[#FAF8F4] overflow-hidden py-14 md:py-22">
            {/* Decorative Background Elements */}
            <div className="absolute top-10 right-10 w-28 h-28 rounded-2xl bg-[#FFE066] border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] rotate-12 hidden lg:block -z-0 opacity-85" />
            <div className="absolute bottom-10 left-10 w-22 h-22 rounded-2xl bg-[#D7CCFA] border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] -rotate-6 hidden lg:block -z-0 opacity-85" />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                <div className="inline-flex items-center gap-2 mb-6 flex-wrap justify-center">
                    <NeoBadge variant="purple" className="text-xs px-3 py-1 font-mono">
                        <Sparkles className="w-3.5 h-3.5 mr-1" />
                        aksara.barakode.id
                    </NeoBadge>
                    <NeoBadge variant="mint" className="text-xs px-3 py-1">
                        Soft Neo-Brutalism
                    </NeoBadge>
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-heading text-neutral-900 tracking-tight leading-[1.08] mb-6">
                    Aksara: Catatan &amp; Tugas,{' '}
                    <span className="bg-[#FFE066] px-3.5 py-0.5 rounded-xl border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] inline-block mt-2">
                        Kolaborasi Nyata.
                    </span>
                </h1>

                <p className="max-w-2xl mx-auto text-base sm:text-lg text-neutral-700 font-medium mb-10 leading-relaxed">
                    Organisir catatan ke dalam <strong>Ruang Kerja</strong>, kelompokkan ke dalam <strong>Grup Topik</strong>,
                    dan buat catatan lengkap dengan <em>Rich Text</em>, <em>Checklist Interaktif</em>, <em>Sketsa Kanvas</em>,
                    serta pengumpulan berkas tugas secara instan.
                </p>

                {/* Alert Banner */}
                {flashError && (
                    <div className="max-w-xl mx-auto mb-8 p-4 rounded-xl bg-[#FFEAEA] border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] text-left flex items-start gap-3.5">
                        <div className="w-8 h-8 rounded-lg bg-[#FF7E7E] border-[1.5px] border-neutral-900 flex items-center justify-center shrink-0 mt-0.5">
                            <AlertTriangle className="w-4 h-4 text-neutral-900" />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-heading font-bold text-sm text-neutral-900">
                                Pemberitahuan Sistem
                            </h4>
                            <p className="text-xs sm:text-sm font-medium text-neutral-800 mt-0.5 leading-snug">
                                {flashError}
                            </p>
                        </div>
                    </div>
                )}

                {flashSuccess && (
                    <div className="max-w-xl mx-auto mb-8 p-4 rounded-xl bg-[#E9F9EE] border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] text-left flex items-start gap-3.5">
                        <div className="w-8 h-8 rounded-lg bg-[#8CE0A4] border-[1.5px] border-neutral-900 flex items-center justify-center shrink-0 mt-0.5">
                            <CheckCircle2 className="w-4 h-4 text-neutral-900" />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-heading font-bold text-sm text-neutral-900">
                                Berhasil
                            </h4>
                            <p className="text-xs sm:text-sm font-medium text-neutral-800 mt-0.5 leading-snug">
                                {flashSuccess}
                            </p>
                        </div>
                    </div>
                )}

                {flashInfo && (
                    <div className="max-w-xl mx-auto mb-8 p-4 rounded-xl bg-[#E8F4FE] border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] text-left flex items-start gap-3.5">
                        <div className="w-8 h-8 rounded-lg bg-[#7CE0F4] border-[1.5px] border-neutral-900 flex items-center justify-center shrink-0 mt-0.5">
                            <Info className="w-4 h-4 text-neutral-900" />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-heading font-bold text-sm text-neutral-900">
                                Akses Masuk Diperlukan
                            </h4>
                            <p className="text-xs sm:text-sm font-medium text-neutral-800 mt-0.5 leading-snug">
                                {flashInfo}
                            </p>
                        </div>
                    </div>
                )}

                {/* Primary CTA Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-4">
                    <a href="/auth/google/redirect" className="w-full sm:w-auto">
                        <NeoButton variant="yellow" size="lg" className="w-full sm:w-auto text-base sm:text-lg">
                            <svg className="w-5 h-5 mr-1" viewBox="0 0 24 24">
                                <path
                                    fill="#000000"
                                    d="M21.35 11.1h-9.17v2.98h5.27c-.23 1.25-.94 2.31-2 3.03v2.52h3.24c1.9-1.75 2.99-4.33 2.99-7.43 0-.71-.06-1.4-.33-2.1z"
                                />
                                <path
                                    fill="#000000"
                                    d="M12.18 21c2.7 0 4.96-.9 6.62-2.43l-3.24-2.52c-.9.6-2.05.95-3.38.95-2.6 0-4.8-1.76-5.59-4.13H3.21v2.6C4.86 18.72 8.27 21 12.18 21z"
                                />
                                <path
                                    fill="#000000"
                                    d="M6.59 12.87c-.2-.6-.31-1.25-.31-1.92s.11-1.32.31-1.92V6.43H3.21C2.55 7.74 2.18 9.21 2.18 10.95s.37 3.21 1.03 4.52l3.38-2.6z"
                                />
                                <path
                                    fill="#000000"
                                    d="M12.18 5.43c1.47 0 2.8.5 3.84 1.49l2.87-2.87C17.14 2.4 14.88 1.5 12.18 1.5 8.27 1.5 4.86 3.78 3.21 6.43l3.38 2.6c.79-2.37 2.99-4.13 5.59-4.13z"
                                />
                            </svg>
                            Masuk dengan Akun Google
                        </NeoButton>
                    </a>

                    <PwaInstallButton
                        variant="mint"
                        size="lg"
                        label="Install Aplikasi"
                        className="w-full sm:w-auto justify-center"
                    />
                </div>

                <p className="text-xs text-neutral-500 font-bold uppercase tracking-wider">
                    Langsung aktif tanpa pendaftaran formulir rumit.
                </p>
            </div>
        </section>
    );
}
