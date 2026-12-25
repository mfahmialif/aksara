import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { NoteGroup } from '@/types';
import NeoModal from '@/Components/UI/NeoModal';
import { NeoInput } from '@/Components/UI/NeoInput';
import NeoButton from '@/Components/UI/NeoButton';
import { useModalPresence, useOverlayEscape } from '@/utils/useModalPresence';
import {
    FolderKanban, Plus, Search, ChevronLeft, ChevronRight,
    Edit3, Trash2, Share2, BookOpen, X, Layers, Settings2, Check,
    GripVertical, Users
} from 'lucide-react';

export interface FloatingTopicSidebarProps {
    groups: NoteGroup[];
    activeGroupId: string | 'all';
    setActiveGroupId: (id: string | 'all') => void;
    totalNotesAll: number;
    canEdit: boolean;
    isOwner: boolean;
    isGroupSharedView?: boolean;
    sharedGroup?: NoteGroup | null;
    isPublicView?: boolean;
    topicLabel?: string;
    onUpdateTopicLabel?: (newLabel: string) => void;
    onOpenAddGroup: () => void;
    onOpenEditGroup: (group: NoteGroup) => void;
    onDeleteGroup: (groupId: string) => void;
    onOpenShareGroup?: (group: NoteGroup) => void;
    onOpenCollabGroup?: (group: NoteGroup) => void;
    onReorderGroups?: (reorderedGroups: { id: string; sort_order: number }[]) => void;
    isMinimized: boolean;
    setIsMinimized: (val: boolean) => void;
    mobileDrawerOpen?: boolean;
    setMobileDrawerOpen?: (val: boolean) => void;
}

const POPULAR_TOPIC_PRESETS = [
    'Topik',
    'Mata Kuliah',
    'Kategori',
    'Proyek',
    'Modul',
    'Bab',
    'Seksi',
    'Folder',
];

export default function FloatingTopicSidebar({
    groups,
    activeGroupId,
    setActiveGroupId,
    totalNotesAll,
    canEdit,
    isOwner,
    isGroupSharedView = false,
    sharedGroup,
    isPublicView = false,
    topicLabel = 'Topik',
    onUpdateTopicLabel,
    onOpenAddGroup,
    onOpenEditGroup,
    onDeleteGroup,
    onOpenShareGroup,
    onOpenCollabGroup,
    onReorderGroups,
    isMinimized,
    setIsMinimized,
    mobileDrawerOpen: controlledMobileDrawerOpen,
    setMobileDrawerOpen: controlledSetMobileDrawerOpen,
}: FloatingTopicSidebarProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [internalMobileDrawerOpen, setInternalMobileDrawerOpen] = useState(false);
    const mobileDrawerOpen = typeof controlledMobileDrawerOpen === 'boolean' ? controlledMobileDrawerOpen : internalMobileDrawerOpen;
    const setMobileDrawerOpen = (val: boolean) => {
        if (controlledSetMobileDrawerOpen) {
            controlledSetMobileDrawerOpen(val);
        } else {
            setInternalMobileDrawerOpen(val);
        }
    };
    const drawerOverlayRef = useRef<HTMLDivElement>(null);
    const { shouldRender: shouldRenderDrawer, isExiting: isExitingDrawer } = useModalPresence(mobileDrawerOpen, {
        exitDurationMs: 195,
        lockScroll: true,
    });
    useOverlayEscape(shouldRenderDrawer, drawerOverlayRef, () => setMobileDrawerOpen(false), !isExitingDrawer && mobileDrawerOpen);

    // Local reactive groups state for live drag reordering
    const [localGroupsList, setLocalGroupsList] = useState<NoteGroup[]>(groups);
    const [draggedGroupId, setDraggedGroupId] = useState<string | null>(null);

    useEffect(() => {
        setLocalGroupsList(groups);
    }, [groups]);

    const canDrag = canEdit && !isGroupSharedView && !searchQuery.trim();

    const handleDragStart = (e: React.DragEvent, group: NoteGroup) => {
        if (!canDrag) return;
        setDraggedGroupId(group.id);
        e.dataTransfer.setData('text/plain', group.id);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent, targetGroup: NoteGroup) => {
        if (!canDrag || !draggedGroupId || draggedGroupId === targetGroup.id) return;
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = 'move';

        setLocalGroupsList((prev) => {
            const fromIndex = prev.findIndex((g) => g.id === draggedGroupId);
            const toIndex = prev.findIndex((g) => g.id === targetGroup.id);
            if (fromIndex < 0 || toIndex < 0) return prev;

            const updated = [...prev];
            const [moved] = updated.splice(fromIndex, 1);
            updated.splice(toIndex, 0, moved);
            return updated;
        });
    };

    const handleDragEnd = () => {
        const currentId = draggedGroupId;
        setDraggedGroupId(null);
        if (!currentId || !onReorderGroups) return;

        const payload = localGroupsList.map((g, idx) => ({
            id: g.id,
            sort_order: idx + 1,
        }));
        onReorderGroups(payload);
    };

    // Modal state for owner to rename topic label
    const [renameModalOpen, setRenameModalOpen] = useState(false);
    const [tempTopicLabel, setTempTopicLabel] = useState(topicLabel);
    const [savingTopicLabel, setSavingTopicLabel] = useState(false);

    useEffect(() => {
        setTempTopicLabel(topicLabel);
    }, [topicLabel]);

    // Filter topics by quick search
    const filteredGroups = localGroupsList.filter((g) =>
        g.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
    );

    // Find active group metadata
    const activeGroup = localGroupsList.find((g) => g.id === activeGroupId);
    const activeGroupName =
        activeGroupId === 'all'
            ? `Semua ${topicLabel}`
            : activeGroup?.name || (isGroupSharedView && sharedGroup ? sharedGroup.name : topicLabel);
    const activeGroupColor =
        activeGroupId === 'all'
            ? '#FFDC58'
            : activeGroup?.color || (isGroupSharedView && sharedGroup?.color) || '#FFDC58';

    const handleSelectTopic = (id: string | 'all') => {
        setActiveGroupId(id);
        setMobileDrawerOpen(false);
    };

    const handleSaveTopicLabel = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = tempTopicLabel.trim() || 'Topik';
        setSavingTopicLabel(true);
        if (onUpdateTopicLabel) {
            await onUpdateTopicLabel(trimmed);
        }
        setSavingTopicLabel(false);
        setRenameModalOpen(false);
    };

    return (
        <>
            {/* ========================================================= */}
            {/* 1. DESKTOP FLOATING / STICKY SIDEBAR (>= md)              */}
            {/* ========================================================= */}
            <div className="hidden md:block shrink-0 sticky top-20 self-start z-20">
                {isMinimized ? (
                    /* MINIMIZED FLOATING PILL TRIGGER */
                    <button
                        type="button"
                        onClick={() => setIsMinimized(false)}
                        className="bg-white hover:bg-[#FFE066]/40 rounded-xl border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] active:translate-x-0.5 active:translate-y-0.5 px-3 py-2 flex items-center gap-2 cursor-pointer transition-all select-none group shrink-0 aksara-pop-in"
                        title={`Buka Sidebar ${topicLabel}`}
                    >
                        <div className="w-6 h-6 rounded-lg bg-neutral-900 flex items-center justify-center shrink-0">
                            <Layers className="w-3.5 h-3.5 text-white" />
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-heading font-bold text-neutral-900">
                            <span>{topicLabel}:</span>
                            {activeGroupId === 'all' ? (
                                <span className="rounded-full bg-[#FFE066] px-2 py-0.5 border border-neutral-900 text-[10px]">
                                    Semua ({totalNotesAll})
                                </span>
                            ) : (
                                <span className="flex items-center gap-1 max-w-[110px] truncate rounded-full bg-white px-2 py-0.5 border border-neutral-900 text-[10px]">
                                    <span
                                        className="w-2 h-2 rounded-full border border-neutral-900 shrink-0"
                                        style={{ backgroundColor: activeGroupColor }}
                                    />
                                    <span className="truncate">{activeGroupName}</span>
                                </span>
                            )}
                        </div>
                        <ChevronRight className="w-4 h-4 text-neutral-900 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                ) : (
                    /* EXPANDED FLOATING SIDEBAR PANEL */
                    <div className="w-64 lg:w-72 bg-white rounded-2xl border-[1.5px] border-neutral-900 shadow-[4px_4px_0px_0px_rgba(23,23,23,1)] overflow-hidden flex flex-col max-h-[calc(100vh-6.5rem)] select-none transition-all duration-200 aksara-sidebar-enter">
                        {/* Header Bar */}
                        <div className="p-3 bg-[#FFF3BF] border-b-[1.5px] border-neutral-900 flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                                <div className="w-6 h-6 rounded-lg bg-neutral-900 flex items-center justify-center shrink-0">
                                    <Layers className="w-3.5 h-3.5 text-white" />
                                </div>
                                <span className="font-heading font-bold text-xs sm:text-sm tracking-tight text-neutral-900 truncate">
                                    Daftar {topicLabel}
                                </span>
                                <span className="px-1.5 py-0.2 rounded-full bg-white border border-neutral-900 text-[10px] font-bold shrink-0">
                                    {groups.length}
                                </span>

                                {/* Owner Topic Term Settings Button */}
                                {isOwner && canEdit && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setTempTopicLabel(topicLabel);
                                            setRenameModalOpen(true);
                                        }}
                                        className="p-1 hover:bg-neutral-900/10 rounded-lg cursor-pointer transition-colors ml-0.5"
                                        title={`Ubah Istilah '${topicLabel}' (misal: Mata Kuliah, Kategori, Proyek...)`}
                                    >
                                        <Settings2 className="w-3.5 h-3.5 text-neutral-900" />
                                    </button>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsMinimized(true)}
                                className="w-7 h-7 rounded-lg bg-white hover:bg-[#FFD0D0] border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)] active:translate-x-0.5 active:translate-y-0.5 flex items-center justify-center cursor-pointer transition-all shrink-0 ml-1"
                                title={`Sembunyikan / Minimize ${topicLabel}`}
                                aria-label={`Minimize ${topicLabel}`}
                            >
                                <ChevronLeft className="w-4 h-4 text-neutral-900" />
                            </button>
                        </div>

                        {/* Search Filter (shown if multiple topics) */}
                        {groups.length > 3 && (
                            <div className="p-2.5 border-b border-neutral-200 bg-[#FAF8F4] shrink-0">
                                <div className="relative">
                                    <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-2.5" />
                                    <input
                                        type="text"
                                        placeholder={`Cari ${topicLabel.toLowerCase()}...`}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white rounded-lg border border-neutral-900/30 focus:border-neutral-900 font-medium focus:outline-none"
                                    />
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            onClick={() => setSearchQuery('')}
                                            className="absolute right-2 top-2 text-neutral-400 hover:text-neutral-900"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Scrollable Topics List */}
                        <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 no-scrollbar">
                            {/* 1. "Semua {topicLabel}" Option (hidden in single group view) */}
                            {!isGroupSharedView && (
                                <button
                                    type="button"
                                    onClick={() => handleSelectTopic('all')}
                                    className={`w-full p-2 rounded-xl border-[1.5px] text-left flex items-center justify-between transition-all cursor-pointer ${
                                        activeGroupId === 'all'
                                            ? 'bg-[#FFE066] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-bold'
                                            : 'bg-white border-neutral-900/15 hover:border-neutral-900 hover:bg-neutral-50'
                                    }`}
                                >
                                    <div className="flex items-center gap-2 min-w-0">
                                        <BookOpen className="w-3.5 h-3.5 text-neutral-900 shrink-0" />
                                        <span className="text-xs font-heading truncate">
                                            Semua {topicLabel}
                                        </span>
                                    </div>
                                    <span className="px-1.5 py-0.2 rounded-full bg-neutral-900 text-white text-[10px] font-bold shrink-0">
                                        {totalNotesAll}
                                    </span>
                                </button>
                            )}

                            {/* 2. Topics List */}
                            {filteredGroups.length === 0 ? (
                                <div className="p-4 text-center text-xs text-neutral-500 font-medium">
                                    {searchQuery ? `${topicLabel} tidak ditemukan` : `Belum ada ${topicLabel.toLowerCase()}`}
                                </div>
                            ) : (
                                filteredGroups.map((group) => {
                                    const isActive = activeGroupId === group.id;
                                    const isDragging = draggedGroupId === group.id;
                                    const noteCount = group.notes?.length || 0;
                                    const topicColor = group.color || '#FFE066';

                                    return (
                                        <div
                                            key={group.id}
                                            draggable={canDrag}
                                            onDragStart={(e) => handleDragStart(e, group)}
                                            onDragOver={(e) => handleDragOver(e, group)}
                                            onDragEnd={handleDragEnd}
                                            className={`group/item rounded-xl border-[1.5px] transition-all flex items-start justify-between p-2 gap-2 select-none ${
                                                isDragging
                                                    ? 'border-2 border-dashed border-neutral-900 bg-[#FFF3BF] opacity-85 scale-[0.98]'
                                                    : isActive
                                                    ? 'border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-bold'
                                                    : 'border-neutral-900/15 hover:border-neutral-900 bg-white hover:bg-neutral-50'
                                            }`}
                                            style={{
                                                backgroundColor: isActive ? topicColor : '#FFFFFF',
                                            }}
                                        >
                                            <div
                                                onClick={() => handleSelectTopic(group.id)}
                                                className="flex-1 min-w-0 text-left flex items-start gap-1.5 cursor-pointer"
                                                title={`${topicLabel}: ${group.name} (${noteCount} catatan)`}
                                            >
                                                {canDrag && (
                                                    <div
                                                        className="cursor-grab active:cursor-grabbing text-neutral-400 group-hover/item:text-neutral-900 shrink-0 mt-0.5 -ml-0.5"
                                                        title="Tarik untuk memindahkan urutan folder"
                                                    >
                                                        <GripVertical className="w-3.5 h-3.5" />
                                                    </div>
                                                )}
                                                <span
                                                    className="w-3 h-3 rounded-full border border-neutral-900 shrink-0 mt-0.5"
                                                    style={{ backgroundColor: topicColor }}
                                                />
                                                <span className="text-xs font-heading font-semibold break-words whitespace-normal min-w-0 text-neutral-900 leading-tight">
                                                    {group.name}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-1 shrink-0 mt-0.5">
                                                {/* Action Buttons */}
                                                <div className="hidden group-hover/item:flex items-center gap-0.5 aksara-pop-in">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onOpenCollabGroup?.(group);
                                                        }}
                                                        className="p-1 rounded-md bg-white hover:bg-[#D7CCFA] border border-neutral-900 text-neutral-900 cursor-pointer transition-colors"
                                                        title={`Kolaborator ${topicLabel}`}
                                                    >
                                                        <Users className="w-3 h-3" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onOpenShareGroup?.(group);
                                                        }}
                                                        className="p-1 rounded-md bg-white hover:bg-[#BDEEF9] border border-neutral-900 text-neutral-900 cursor-pointer transition-colors"
                                                        title={`Bagikan ${topicLabel}`}
                                                    >
                                                        <Share2 className="w-3 h-3" />
                                                    </button>

                                                    {canEdit && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onOpenEditGroup(group);
                                                                }}
                                                                className="p-1 rounded-md bg-white hover:bg-[#FFE066] border border-neutral-900 text-neutral-900 cursor-pointer transition-colors"
                                                                title={`Ubah Nama & Warna ${topicLabel}`}
                                                            >
                                                                <Edit3 className="w-3 h-3" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onDeleteGroup(group.id);
                                                                }}
                                                                className="p-1 rounded-md bg-white hover:bg-[#FFD0D0] border border-neutral-900 text-neutral-900 cursor-pointer transition-colors"
                                                                title={`Hapus ${topicLabel}`}
                                                            >
                                                                <Trash2 className="w-3 h-3 hover:text-rose-700" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>

                                                {/* Note Count Badge */}
                                                <span className="px-1.5 py-0.2 rounded-full bg-neutral-900 text-white text-[10px] font-bold shrink-0">
                                                    {noteCount}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Footer: Add Topic Button */}
                        {canEdit && !isGroupSharedView && (
                            <div className="p-2.5 border-t border-neutral-200 bg-[#FAF8F4] shrink-0">
                                <button
                                    type="button"
                                    onClick={onOpenAddGroup}
                                    className="w-full py-2 px-3 rounded-xl bg-white hover:bg-[#FFE066] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] active:translate-x-0.5 active:translate-y-0.5 text-xs font-heading font-bold text-neutral-900 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>Tambah {topicLabel} Baru</span>
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ========================================================= */}
            {/* 2. MOBILE FLOATING TRIGGER & DRAWER (< md)                */}
            {/* ========================================================= */}
            <div className="md:hidden">
                {/* Floating Mobile Trigger Button (bottom-left) */}
                <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(true)}
                    className="fixed left-4 bottom-20 z-40 rounded-full bg-[#FFE066] border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] active:translate-x-0.5 active:translate-y-0.5 px-3.5 py-2 flex items-center gap-2 cursor-pointer select-none"
                    title={`Pilih ${topicLabel}`}
                >
                    <Layers className="w-4 h-4 text-neutral-900 shrink-0" />
                    <span className="font-heading font-bold text-xs text-neutral-900 truncate max-w-[130px]">
                        {activeGroupId === 'all' ? `Semua ${topicLabel}` : activeGroupName}
                    </span>
                    <span className="px-1.5 py-0.2 rounded-full bg-neutral-900 text-white text-[10px] font-bold">
                        {activeGroupId === 'all'
                            ? totalNotesAll
                            : activeGroup?.notes?.length || 0}
                    </span>
                </button>

                {/* Mobile Drawer Overlay */}
                {shouldRenderDrawer &&
                    (typeof document !== 'undefined'
                        ? createPortal(
                              <div
                                  ref={drawerOverlayRef}
                                  data-aksara-overlay="true"
                                  data-aksara-exiting={isExitingDrawer ? 'true' : undefined}
                                  className={`fixed inset-0 z-50 ${isExitingDrawer ? 'pointer-events-none' : ''}`}
                              >
                                  <div
                                      className={`fixed inset-0 bg-neutral-950/50 backdrop-blur-[2px] ${
                                          isExitingDrawer ? 'aksara-backdrop-exit' : 'aksara-backdrop-enter'
                                      }`}
                                      onClick={() => setMobileDrawerOpen(false)}
                                  />
                                  <div
                                      className={`fixed inset-x-4 top-16 bottom-20 z-10 bg-[#FAF8F4] rounded-2xl border-[1.5px] border-neutral-900 shadow-[5px_5px_0px_0px_rgba(23,23,23,1)] flex flex-col overflow-hidden ${
                                          isExitingDrawer ? 'aksara-pop-out' : 'aksara-pop-in'
                                      }`}
                                  >
                                      {/* Drawer Header */}
                                      <div className="p-3.5 bg-[#FFF3BF] border-b-[1.5px] border-neutral-900 flex items-center justify-between shrink-0">
                                          <div className="flex items-center gap-2 min-w-0">
                                              <Layers className="w-4 h-4 text-neutral-900" />
                                              <span className="font-heading font-bold text-sm text-neutral-900">
                                                  Pilih {topicLabel}
                                              </span>
                                              {isOwner && canEdit && (
                                                  <button
                                                      type="button"
                                                      onClick={() => {
                                                          setMobileDrawerOpen(false);
                                                          setTempTopicLabel(topicLabel);
                                                          setRenameModalOpen(true);
                                                      }}
                                                      className="p-1 hover:bg-neutral-900/10 rounded-lg cursor-pointer"
                                                      title="Ubah Istilah"
                                                  >
                                                      <Settings2 className="w-3.5 h-3.5 text-neutral-900" />
                                                  </button>
                                              )}
                                          </div>
                                          <button
                                              type="button"
                                              onClick={() => setMobileDrawerOpen(false)}
                                              className="w-7 h-7 rounded-lg bg-white hover:bg-[#FFD0D0] border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center cursor-pointer"
                                          >
                                              <X className="w-4 h-4 text-neutral-900" />
                                          </button>
                                      </div>

                                      {/* Topics List */}
                                      <div className="flex-1 overflow-y-auto p-3 space-y-2">
                                          {!isGroupSharedView && (
                                              <button
                                                  type="button"
                                                  onClick={() => handleSelectTopic('all')}
                                                  className={`w-full p-2.5 rounded-xl border-[1.5px] border-neutral-900 text-left flex items-center justify-between cursor-pointer ${
                                                      activeGroupId === 'all'
                                                          ? 'bg-[#FFE066] shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-bold'
                                                          : 'bg-white shadow-[1px_1px_0px_0px_rgba(23,23,23,1)]'
                                                  }`}
                                              >
                                                  <div className="flex items-center gap-2">
                                                      <BookOpen className="w-4 h-4 text-neutral-900" />
                                                      <span className="text-xs font-heading">
                                                          Semua {topicLabel}
                                                      </span>
                                                  </div>
                                                  <span className="px-2 py-0.5 rounded-full bg-neutral-900 text-white text-xs font-bold">
                                                      {totalNotesAll}
                                                  </span>
                                              </button>
                                          )}

                                          {localGroupsList.map((group) => {
                                              const isActive = activeGroupId === group.id;
                                              const noteCount = group.notes?.length || 0;
                                              const topicColor = group.color || '#FFE066';

                                              return (
                                                  <div
                                                      key={group.id}
                                                      className={`p-2.5 rounded-xl border-[1.5px] border-neutral-900 flex items-start justify-between gap-2 ${
                                                          isActive
                                                              ? 'shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-bold'
                                                              : 'bg-white shadow-[1px_1px_0px_0px_rgba(23,23,23,1)]'
                                                      }`}
                                                      style={{
                                                          backgroundColor: isActive ? topicColor : '#FFFFFF',
                                                      }}
                                                  >
                                                      <button
                                                          type="button"
                                                          onClick={() => handleSelectTopic(group.id)}
                                                          className="flex-1 text-left flex items-start gap-2 min-w-0 cursor-pointer"
                                                      >
                                                          <span
                                                              className="w-3 h-3 rounded-full border border-neutral-900 shrink-0 mt-0.5"
                                                              style={{ backgroundColor: topicColor }}
                                                          />
                                                          <span className="text-xs font-heading break-words whitespace-normal text-neutral-900 leading-tight min-w-0">
                                                              {group.name}
                                                          </span>
                                                      </button>

                                                      <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
                                                          <button
                                                              type="button"
                                                              onClick={() => {
                                                                  setMobileDrawerOpen(false);
                                                                  onOpenCollabGroup?.(group);
                                                              }}
                                                              className="p-1 rounded-md bg-white border border-neutral-900 cursor-pointer"
                                                              title={`Kolaborator ${topicLabel}`}
                                                          >
                                                              <Users className="w-3.5 h-3.5 text-neutral-900" />
                                                          </button>
                                                          <button
                                                              type="button"
                                                              onClick={() => {
                                                                  setMobileDrawerOpen(false);
                                                                  onOpenShareGroup?.(group);
                                                              }}
                                                              className="p-1 rounded-md bg-white border border-neutral-900 cursor-pointer"
                                                              title={`Bagikan ${topicLabel}`}
                                                          >
                                                              <Share2 className="w-3.5 h-3.5 text-neutral-900" />
                                                          </button>

                                                          {canEdit && (
                                                              <>
                                                                  <button
                                                                      type="button"
                                                                      onClick={() => {
                                                                          setMobileDrawerOpen(false);
                                                                          onOpenEditGroup(group);
                                                                      }}
                                                                      className="p-1 rounded-md bg-white border border-neutral-900 cursor-pointer"
                                                                      title={`Edit ${topicLabel}`}
                                                                  >
                                                                      <Edit3 className="w-3.5 h-3.5 text-neutral-900" />
                                                                  </button>
                                                                  <button
                                                                      type="button"
                                                                      onClick={() => {
                                                                          setMobileDrawerOpen(false);
                                                                          onDeleteGroup(group.id);
                                                                      }}
                                                                      className="p-1 rounded-md bg-white border border-neutral-900 cursor-pointer"
                                                                      title={`Hapus ${topicLabel}`}
                                                                  >
                                                                      <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                                                                  </button>
                                                              </>
                                                          )}

                                                          <span className="px-1.5 py-0.5 rounded-full bg-neutral-900 text-white text-[10px] font-bold">
                                                              {noteCount}
                                                          </span>
                                                      </div>
                                                  </div>
                                              );
                                          })}
                                      </div>

                                      {/* Mobile Drawer Footer: Add Topic */}
                                      {canEdit && !isGroupSharedView && (
                                          <div className="p-3 border-t border-neutral-200 bg-white shrink-0">
                                              <button
                                                  type="button"
                                                  onClick={() => {
                                                      setMobileDrawerOpen(false);
                                                      onOpenAddGroup();
                                                  }}
                                                  className="w-full py-2.5 px-3 rounded-xl bg-[#FFE066] hover:bg-[#ffe785] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-heading font-bold text-xs text-neutral-900 flex items-center justify-center gap-2 cursor-pointer"
                                              >
                                                  <Plus className="w-4 h-4 text-neutral-900" />
                                                  <span>Tambah {topicLabel} Baru</span>
                                              </button>
                                          </div>
                                      )}
                                  </div>
                              </div>,
                              document.body
                          )
                        : null)}
            </div>

            {/* ========================================================= */}
            {/* 3. OWNER MODAL: RENAME TOPIC TERMINOLOGY                  */}
            {/* ========================================================= */}
            {isOwner && (
                <NeoModal
                    isOpen={renameModalOpen}
                    onClose={() => setRenameModalOpen(false)}
                    title="Ubah Istilah Topik"
                    maxWidth="sm"
                >
                    <form onSubmit={handleSaveTopicLabel} className="space-y-4">
                        <p className="text-xs text-neutral-700 font-medium leading-relaxed">
                            Sesuaikan istilah pengelompokan catatan untuk ruang kerja ini sesuai kebutuhan Anda. Contoh: <strong>Mata Kuliah</strong>, <strong>Topik</strong>, <strong>Kategori</strong>, <strong>Proyek</strong>, <strong>Bab</strong>, atau <strong>Modul</strong>.
                        </p>

                        <div>
                            <NeoInput
                                label="Nama Istilah (Tunggal)"
                                placeholder="Contoh: Mata Kuliah, Topik, Proyek..."
                                value={tempTopicLabel}
                                onChange={(e) => setTempTopicLabel(e.target.value)}
                                maxLength={50}
                                required
                                autoFocus
                            />

                            <div className="mt-3">
                                <span className="text-[11px] font-heading font-bold uppercase text-neutral-500 block mb-1.5">
                                    Pilihan Populer:
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    {POPULAR_TOPIC_PRESETS.map((preset) => {
                                        const isSelected = tempTopicLabel.trim().toLowerCase() === preset.toLowerCase();
                                        return (
                                            <button
                                                key={preset}
                                                type="button"
                                                onClick={() => setTempTopicLabel(preset)}
                                                className={`text-[11px] font-heading font-bold px-2.5 py-1 rounded-full border-[1.5px] border-neutral-900 transition-all cursor-pointer ${
                                                    isSelected
                                                        ? 'bg-[#FFE066] shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]'
                                                        : 'bg-white hover:bg-neutral-100 shadow-[1px_1px_0px_0px_rgba(23,23,23,1)]'
                                                }`}
                                            >
                                                {preset}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="pt-2 flex items-center justify-end gap-2 border-t border-neutral-200">
                            <NeoButton
                                type="button"
                                variant="white"
                                size="sm"
                                onClick={() => setRenameModalOpen(false)}
                            >
                                Batal
                            </NeoButton>
                            <NeoButton
                                type="submit"
                                variant="yellow"
                                size="sm"
                                disabled={savingTopicLabel || !tempTopicLabel.trim()}
                            >
                                {savingTopicLabel ? 'Menyimpan...' : 'Simpan Istilah'}
                            </NeoButton>
                        </div>
                    </form>
                </NeoModal>
            )}
        </>
    );
}
