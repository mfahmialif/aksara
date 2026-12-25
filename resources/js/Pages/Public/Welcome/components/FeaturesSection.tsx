import React from 'react';
import NeoCard from '@/Components/UI/NeoCard';
import { BookOpen, CheckSquare, PenTool, Users } from 'lucide-react';

export default function FeaturesSection() {
    return (
        <section className="py-12 sm:py-16 bg-[#FAF8F4] border-b-[1.5px] border-neutral-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-heading tracking-tight mb-2 sm:mb-3 text-neutral-900">
                        Editor Multi-Komponen Terpadu
                    </h2>
                    <p className="text-xs sm:text-base text-neutral-600 font-medium">
                        Satu catatan menampung teks kaya, checklist tugas interaktif dengan animasi confetti,
                        sketsa tangan bebas kanvas HTML5, serta pengunggah file dengan batasan dinamis.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    <NeoCard color="bg-white" shadowSize="md" hoverEffect className="p-5 sm:p-6">
                        <div className="w-11 h-11 rounded-xl bg-[#FFE066] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center mb-4">
                            <BookOpen className="w-5 h-5 text-neutral-900" />
                        </div>
                        <h3 className="font-heading font-bold text-lg mb-2 text-neutral-900">TipTap Rich Text</h3>
                        <p className="text-xs text-neutral-600 font-medium leading-relaxed">
                            Format tulisan lengkap: heading, bold, italic, bullet list, quote, hingga code block dengan navigasi cepat.
                        </p>
                    </NeoCard>

                    <NeoCard color="bg-white" shadowSize="md" hoverEffect className="p-5 sm:p-6">
                        <div className="w-11 h-11 rounded-xl bg-[#BDEFD0] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center mb-4">
                            <CheckSquare className="w-5 h-5 text-neutral-900" />
                        </div>
                        <h3 className="font-heading font-bold text-lg mb-2 text-neutral-900">Checklist &amp; Confetti</h3>
                        <p className="text-xs text-neutral-600 font-medium leading-relaxed">
                            Coret daftar tugas satu per satu dengan persentase progres dinamis dan perayaan confetti saat semua tugas tuntas.
                        </p>
                    </NeoCard>

                    <NeoCard color="bg-white" shadowSize="md" hoverEffect className="p-5 sm:p-6">
                        <div className="w-11 h-11 rounded-xl bg-[#D7CCFA] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center mb-4">
                            <PenTool className="w-5 h-5 text-neutral-900" />
                        </div>
                        <h3 className="font-heading font-bold text-lg mb-2 text-neutral-900">Sketsa Tangan Kanvas</h3>
                        <p className="text-xs text-neutral-600 font-medium leading-relaxed">
                            Goreskan diagram, coretan cepat, atau tanda tangan dengan pilihan palet warna tebal dan fitur touch lock mobile.
                        </p>
                    </NeoCard>

                    <NeoCard color="bg-white" shadowSize="md" hoverEffect className="p-5 sm:p-6">
                        <div className="w-11 h-11 rounded-xl bg-[#BDEEF9] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center mb-4">
                            <Users className="w-5 h-5 text-neutral-900" />
                        </div>
                        <h3 className="font-heading font-bold text-lg mb-2 text-neutral-900">Kolaborasi Berlapis</h3>
                        <p className="text-xs text-neutral-600 font-medium leading-relaxed">
                            Bagikan seluruh ruang kerja aplikasi atau isolasi kolaborasi hanya pada satu catatan tertentu tanpa membocorkan materi lainnya.
                        </p>
                    </NeoCard>
                </div>
            </div>
        </section>
    );
}
