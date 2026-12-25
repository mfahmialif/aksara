import React from 'react';
import { Note } from '@/types';
import NeoCard from '@/Components/UI/NeoCard';
import { NeoBadge } from '@/Components/UI/NeoInput';
import DebouncedPrefetchLink from '@/Components/DebouncedPrefetchLink';
import { FileText, ArrowRight } from 'lucide-react';

interface StandaloneNotesSectionProps {
    standaloneNotes: Note[];
}

export default function StandaloneNotesSection({ standaloneNotes }: StandaloneNotesSectionProps) {
    if (!standaloneNotes || standaloneNotes.length === 0) return null;

    return (
        <section className="mb-12">
            <div className="flex items-center gap-2.5 mb-4">
                <NeoBadge variant="coral">Kolaborasi Catatan</NeoBadge>
                <h2 className="text-lg sm:text-xl font-bold font-heading tracking-tight text-neutral-900">
                    Catatan Khusus Dibagikan ke Saya ({standaloneNotes.length})
                </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {standaloneNotes.map((note) => (
                    <NeoCard
                        key={note.id}
                        color="bg-white"
                        shadowSize="md"
                        hoverEffect
                        className="h-full flex flex-col justify-between overflow-hidden"
                    >
                        <div>
                            <div className="bg-[#C4ECFC] p-4 border-b-[1.5px] border-neutral-900 flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="p-2 rounded-lg bg-white border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]">
                                        <FileText className="w-4 h-4 text-neutral-900" />
                                    </div>
                                    <div>
                                        <h3 className="font-heading font-bold text-base sm:text-lg text-neutral-900 truncate max-w-[180px]">
                                            {note.title}
                                        </h3>
                                        <p className="text-[11px] text-neutral-700 font-medium">
                                            Di dalam: {note.group?.app?.name} &bull; {note.category === 'task' ? 'Tugas' : 'Catatan'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 space-y-3">
                                <p className="text-xs text-neutral-600 line-clamp-2 font-medium min-h-[32px]">
                                    Dibuat oleh: {note.group?.app?.owner?.name} ({note.group?.app?.owner?.email})
                                </p>
                                <span className="inline-block text-[11px] font-semibold text-neutral-700 bg-[#FAF8F4] px-2.5 py-0.5 rounded-full border border-neutral-900/20">
                                    Akses kolaborasi khusus pada catatan ini
                                </span>
                            </div>
                        </div>

                        <div className="p-4 pt-0">
                            <DebouncedPrefetchLink
                                href={`/notes/${note.id}`}
                                prefetch="hover"
                                cacheFor="1m"
                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-[#FFE066]/40 border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-heading font-bold text-xs transition-all"
                            >
                                Buka Catatan Ini
                                <ArrowRight className="w-4 h-4" />
                            </DebouncedPrefetchLink>
                        </div>
                    </NeoCard>
                ))}
            </div>
        </section>
    );
}
