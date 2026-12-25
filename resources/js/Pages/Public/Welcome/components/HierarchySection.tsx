import React from 'react';

export default function HierarchySection() {
    return (
        <section className="py-12 sm:py-16 bg-[#FAF8F4]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-8 sm:mb-12">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-heading tracking-tight text-neutral-900">
                        Arsitektur Hierarki 3-Tingkat
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                    <div className="p-5 sm:p-6 bg-white rounded-2xl border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)]">
                        <span className="text-[11px] font-bold bg-[#FFE066] px-2.5 py-0.5 rounded-full border border-neutral-900 mb-3 inline-block">
                            LEVEL 1
                        </span>
                        <h4 className="font-heading font-bold text-lg mb-2 text-neutral-900">Aplikasi Catatan (Workspace)</h4>
                        <p className="text-xs text-neutral-600 font-medium leading-relaxed">
                            Ruang kerja independen seperti <em>Catatan Tugas Kuliah</em>, <em>Proyek Freelance</em>, atau <em>Jurnal Pribadi</em> dengan tema warna dan izin khusus.
                        </p>
                    </div>

                    <div className="p-5 sm:p-6 bg-white rounded-2xl border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)]">
                        <span className="text-[11px] font-bold bg-[#D7CCFA] px-2.5 py-0.5 rounded-full border border-neutral-900 mb-3 inline-block text-neutral-900">
                            LEVEL 2
                        </span>
                        <h4 className="font-heading font-bold text-lg mb-2 text-neutral-900">Grup (Folder Topik)</h4>
                        <p className="text-xs text-neutral-600 font-medium leading-relaxed">
                            Pengelompokan materi seperti <em>Bahasa Indonesia</em>, <em>Bahasa Inggris</em>, dan <em>Bahasa Arab</em> yang dapat diurutkan secara dinamis.
                        </p>
                    </div>

                    <div className="p-5 sm:p-6 bg-white rounded-2xl border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)]">
                        <span className="text-[11px] font-bold bg-[#BDEFD0] px-2.5 py-0.5 rounded-full border border-neutral-900 mb-3 inline-block text-neutral-900">
                            LEVEL 3
                        </span>
                        <h4 className="font-heading font-bold text-lg mb-2 text-neutral-900">Catatan (Biasa &amp; Tugas)</h4>
                        <p className="text-xs text-neutral-600 font-medium leading-relaxed">
                            Catatan multi-komponen dengan opsi pengingat deadline otomatis dan kuota upload file yang divalidasi langsung dari database admin.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
