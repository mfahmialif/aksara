import React, { useState } from 'react';
import { usePage, router } from '@inertiajs/react';
import { NoteApp, PageProps } from '@/types';
import NeoCard from '@/Components/UI/NeoCard';
import DebouncedPrefetchLink from '@/Components/DebouncedPrefetchLink';
import {
    BookOpen, Globe, Lock, ArrowRight, Users, BookmarkCheck, Trash2,
    User as UserIcon, Settings, Copy, RefreshCw, GitFork
} from 'lucide-react';
import { getCsrfToken } from '@/utils/csrf';

interface AppCardProps {
    app: NoteApp;
    themeBg: string;
    onEdit?: (app: NoteApp) => void;
    onDuplicate?: (app: NoteApp) => void;
    onSync?: (app: NoteApp) => void;
    onViewClones?: (app: NoteApp) => void;
    onDelete?: (app: NoteApp) => void;
}

export default function AppCard({
    app,
    themeBg,
    onEdit,
    onDuplicate,
    onSync,
    onViewClones,
    onDelete,
}: AppCardProps) {
    const { auth } = usePage<PageProps>().props;
    const isOwner = Boolean(auth?.user?.id && app.owner_id === auth.user.id);
    const isSaved = Boolean(app.is_saved && !isOwner);
    const isShared = Boolean(auth?.user?.id && app.owner_id && !isOwner && !isSaved);
    const totalNotes = app.groups?.reduce((acc, g) => acc + (g.notes?.length || 0), 0) || 0;

    const [isRemoving, setIsRemoving] = useState(false);

    const handleRemoveSaved = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (isRemoving) return;

        if (!confirm(`Hapus ruang kerja "${app.name}" dari daftar link tersimpan Anda?`)) {
            return;
        }

        setIsRemoving(true);
        try {
            const csrfToken = getCsrfToken();
            await fetch('/saved-links', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: JSON.stringify({
                    item_type: 'app',
                    item_id: app.id,
                }),
            });

            router.reload({ only: ['apps', 'counts'] });
        } catch {
            setIsRemoving(false);
        }
    };

    return (
        <NeoCard
            color="bg-white"
            shadowSize="md"
            hoverEffect
            className="h-full flex flex-col justify-between overflow-hidden"
        >
            <div className="flex-1 flex flex-col">
                {/* Soft Pastel Header */}
                <div className={`${themeBg} p-4 min-h-[72px] border-b-[1.5px] border-neutral-900 flex items-center justify-between gap-2`}>
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-2 rounded-xl bg-white/90 backdrop-blur-xs border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)] shrink-0">
                            <BookOpen className="w-4 h-4 text-neutral-900" />
                        </div>
                        <div className="min-w-0">
                            <h3 className="font-heading font-bold text-base sm:text-lg text-neutral-900 truncate max-w-[180px] tracking-tight">
                                {app.name}
                            </h3>
                            {!isOwner && (
                                <p className="text-[11px] text-neutral-800/80 font-medium truncate max-w-[180px]">
                                    Pemilik: {app.owner?.name || 'Pengguna Lain'}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                        {isSaved && (
                            <button
                                type="button"
                                onClick={handleRemoveSaved}
                                disabled={isRemoving}
                                title="Hapus dari daftar tersimpan"
                                className="p-1.5 rounded-lg bg-white/85 hover:bg-rose-100 border border-neutral-900/25 hover:border-neutral-900 transition-all group cursor-pointer"
                            >
                                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-700 group-hover:hidden" />
                                <Trash2 className="w-3.5 h-3.5 text-rose-700 hidden group-hover:block" />
                            </button>
                        )}
                        {isShared && (
                            <span title="Ruang Kolaborasi" className="p-1.5 rounded-lg bg-white/85 border border-neutral-900/25">
                                <Users className="w-3.5 h-3.5 text-neutral-900" />
                            </span>
                        )}
                        {onDuplicate && Boolean(app.is_duplicable) && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onDuplicate(app);
                                }}
                                title="Duplikat Ruang Kerja Ini"
                                className="p-1.5 rounded-lg bg-white/85 hover:bg-white border border-neutral-900/25 hover:border-neutral-900 transition-all cursor-pointer"
                            >
                                <Copy className="w-3.5 h-3.5 text-neutral-900" />
                            </button>
                        )}
                        {onSync && Boolean(app.cloned_from_id) && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onSync(app);
                                }}
                                title="Tarik Sinkronisasi dari Ruang Kerja Asal"
                                className="p-1.5 rounded-lg bg-white/85 hover:bg-white border border-neutral-900/25 hover:border-neutral-900 transition-all cursor-pointer"
                            >
                                <RefreshCw className="w-3.5 h-3.5 text-neutral-900" />
                            </button>
                        )}
                        {(isOwner || isShared) && onEdit && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onEdit(app);
                                }}
                                title="Pengaturan & Edit Ruang Kerja"
                                className="p-1.5 rounded-lg bg-white/85 hover:bg-white border border-neutral-900/25 hover:border-neutral-900 transition-all cursor-pointer"
                            >
                                <Settings className="w-3.5 h-3.5 text-neutral-900" />
                            </button>
                        )}
                        {isOwner && onDelete && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onDelete(app);
                                }}
                                title="Hapus Ruang Kerja"
                                className="p-1.5 rounded-lg bg-white/85 hover:bg-rose-100 border border-neutral-900/25 hover:border-neutral-900 transition-all cursor-pointer"
                            >
                                <Trash2 className="w-3.5 h-3.5 text-neutral-900" />
                            </button>
                        )}
                        <span className="p-1.5 rounded-lg bg-white/60" title={app.is_public ? (app.public_permission === 'edit' ? 'Publik (Bisa Diedit)' : 'Publik (Hanya Baca)') : 'Privat'}>
                            {app.is_public ? (
                                <Globe className={`w-3.5 h-3.5 ${app.public_permission === 'edit' ? 'text-emerald-700' : 'text-neutral-900'}`} />
                            ) : (
                                <Lock className="w-3.5 h-3.5 text-neutral-600" />
                            )}
                        </span>
                    </div>
                </div>

                <div className="p-4 space-y-3">
                    <p className="text-xs text-neutral-600 line-clamp-2 font-medium min-h-[32px]">
                        {app.description || (isSaved ? 'Tautan ruang kerja publik yang Anda simpan.' : (isShared ? 'Ruang kerja bersama dengan kolaborator.' : 'Tidak ada deskripsi ruang kerja.'))}
                    </p>

                    {(isShared || isSaved) && app.owner && (
                        <div className="flex items-center gap-1.5 text-xs text-neutral-800">
                            {app.owner.avatar ? (
                                <img
                                    src={app.owner.avatar}
                                    alt={app.owner.name}
                                    className="w-4 h-4 rounded-full border border-black object-cover shrink-0"
                                />
                            ) : (
                                <UserIcon className="w-3.5 h-3.5 text-black shrink-0" />
                            )}
                            <span className="truncate">
                                <span className="font-bold text-black">Pemilik:</span> {app.owner.name}
                            </span>
                        </div>
                    )}

                    <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 flex-wrap">
                        {isSaved && (
                            <span className="px-2 py-0.5 rounded-full bg-[#BDEFD0] text-neutral-900 border border-neutral-900 text-[10px] font-bold">
                                Link Tersimpan
                            </span>
                        )}
                        {Boolean(app.cloned_from_id) && (
                            <span
                                className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-neutral-900 text-[10px] font-bold flex items-center gap-1"
                                title={`Hasil duplikasi dari: ${app.cloned_from?.name || 'Ruang Kerja Induk'}`}
                            >
                                <GitFork className="w-3 h-3 text-amber-800" />
                                <span>Hasil Duplikat</span>
                            </span>
                        )}
                        {isOwner && Boolean(app.is_duplicable) && (app.clone_count || 0) > 0 && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onViewClones?.(app);
                                }}
                                className="px-2 py-0.5 rounded-full bg-[#E0E7FF] hover:bg-[#c7d2fe] border border-neutral-900 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                                title={`Total ${app.clone_count} kali diduplikat (${app.active_clones_count || 0} pengguna aktif saat ini). Klik untuk melihat daftar.`}
                            >
                                <GitFork className="w-3 h-3 text-indigo-700" />
                                <span>{app.clone_count} Duplikat</span>
                            </button>
                        )}
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F4] border border-neutral-900/20 text-neutral-800">
                            {app.groups?.length || 0} {app.topic_label || 'Topik'}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F4] border border-neutral-900/20 text-neutral-800">
                            {totalNotes} Catatan
                        </span>
                    </div>
                </div>
            </div>

            <div className="p-4 pt-0">
                <DebouncedPrefetchLink
                    href={`/app/${app.id}`}
                    prefetch="hover"
                    cacheFor="1m"
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-heading font-bold text-xs transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_rgba(23,23,23,1)] ${
                        isSaved
                            ? 'bg-[#BDEFD0] hover:bg-[#a9e8c1] text-neutral-900'
                            : (isShared ? 'bg-[#D7CCFA] hover:bg-[#cabaf8] text-neutral-900' : 'bg-white hover:bg-[#FFE066]/40 text-neutral-900')
                    }`}
                >
                    {isSaved ? 'Buka Link Tersimpan' : (isShared ? 'Buka Kolaborasi' : 'Buka Workspace')}
                    <ArrowRight className="w-4 h-4" />
                </DebouncedPrefetchLink>
            </div>
        </NeoCard>
    );
}
