import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChecklistItem, Note, NoteGroup, SystemSettings, User } from '@/types';
import NeoButton from '@/Components/UI/NeoButton';
import { NeoBadge } from '@/Components/UI/NeoInput';
import RichTextEditor from '@/Components/Editor/RichTextEditor';
import ChecklistEditor from '@/Components/Editor/ChecklistEditor';
import DrawingCanvas from '@/Components/Editor/DrawingCanvas';
import AttachmentsManager from '@/Components/Editor/AttachmentsManager';
import PersonalNoteReminder from '@/Components/PersonalNoteReminder';
import {
    X, Check, AlertCircle, Users, Share2, Trash2,
    FileText, CheckSquare, PenTool, Paperclip, Clock,
    Folder, Maximize2, Minimize2, Pin, Copy, FolderInput, RefreshCw
} from 'lucide-react';
import { isTopmostOverlay, lockBodyScroll, unlockBodyScroll } from '@/utils/modalScrollLock';
import { getCsrfHeaders } from '@/utils/csrf';

interface KeepNoteModalProps {
    note: Note | null;
    isOpen: boolean;
    onClose: () => void;
    groups: NoteGroup[];
    canEdit: boolean;
    user: User | null;
    systemSettings?: SystemSettings;
    topicLabel?: string;
    canManageTaskUpload?: boolean;
    isAppPublic?: boolean;
    onNoteUpdated: (note: Note) => void;
    onNoteCreated?: (note: Note) => void;
    onDeleteNote: (noteId: string) => void;
    onOpenCollab?: (note: Note) => void;
    onOpenShare?: (note: Note) => void;
    onRegisterFlush?: (flushFn: (() => Promise<void>) | null) => void;
}

function formatDatetimeLocal(value?: string | Date | null): string {
    if (!value) return '';
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function KeepNoteModal({
    note,
    isOpen,
    onClose,
    groups,
    canEdit,
    user,
    systemSettings,
    topicLabel,
    canManageTaskUpload = false,
    isAppPublic = false,
    onNoteUpdated,
    onNoteCreated,
    onDeleteNote,
    onOpenCollab,
    onOpenShare,
    onRegisterFlush,
}: KeepNoteModalProps) {
    const [activeNote, setActiveNote] = useState<Note | null>(note);
    const activeNoteRef = useRef<Note | null>(note);
    const isNewNote = !activeNote?.id || activeNote.id === '0' || activeNote.id === '';

    const [isFullscreen, setIsFullscreen] = useState(false);
    const [title, setTitle] = useState(note?.title || '');
    const [category, setCategory] = useState<'regular' | 'task'>(note?.category || 'regular');
    const [isPinned, setIsPinned] = useState(note?.is_pinned || false);
    const [allowPublicUpload, setAllowPublicUpload] = useState(Boolean(note?.allow_public_upload));
    const [deadline, setDeadline] = useState(formatDatetimeLocal(note?.deadline_at));
    const [reminderDays, setReminderDays] = useState(
        note?.reminder_days_before ?? (user?.default_reminder_days || 1)
    );

    const [noteType, setNoteType] = useState<'text' | 'checklist' | 'drawing'>('text');
    const [showAttachments, setShowAttachments] = useState(false);
    const [htmlContent, setHtmlContent] = useState('');
    const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
    const [drawingData, setDrawingData] = useState<string | null>(note?.drawing_data || null);

    // Auto-Save State
    const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
    const [saveErrorMsg, setSaveErrorMsg] = useState<string | null>(null);
    const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
    const [isRequestInFlight, setIsRequestInFlight] = useState(false);
    const [autoFocusTitleOnNew, setAutoFocusTitleOnNew] = useState(false);
    const [shouldRender, setShouldRender] = useState(isOpen);
    const [isClosing, setIsClosing] = useState(false);
    const shouldRenderRef = useRef(isOpen);
    const isClosingRef = useRef(false);
    const hasCompletedCloseAnimRef = useRef(false);
    const externalCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const overlayRef = useRef<HTMLDivElement>(null);

    useEffect(() => { shouldRenderRef.current = shouldRender; }, [shouldRender]);
    useEffect(() => { isClosingRef.current = isClosing; }, [isClosing]);

    const titleInputRef = useRef<HTMLInputElement>(null);
    const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
    const isDirtyRef = useRef(false);
    const dirtyVersionRef = useRef(0);
    const lastSavedVersionRef = useRef(0);
    const inFlightSaveRef = useRef<Promise<boolean> | null>(null);
    const initializedKeyRef = useRef<string | null>(null);
    const createdNoteIdRef = useRef<string | null>(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            if (autoSaveTimerRef.current) {
                clearTimeout(autoSaveTimerRef.current);
            }
            if (externalCloseTimerRef.current) {
                clearTimeout(externalCloseTimerRef.current);
            }
        };
    }, []);

    // Folder Switcher State
    const [isFolderPickerOpen, setIsFolderPickerOpen] = useState(false);
    const isFolderPickerOpenRef = useRef(false);
    useEffect(() => { isFolderPickerOpenRef.current = isFolderPickerOpen; }, [isFolderPickerOpen]);
    const folderPickerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isFolderPickerOpen) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (folderPickerRef.current && !folderPickerRef.current.contains(e.target as Node)) {
                setIsFolderPickerOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isFolderPickerOpen]);

    // Form ref to eliminate stale closures
    const formRef = useRef({
        title,
        category,
        isPinned,
        deadline,
        reminderDays,
        noteType,
        htmlContent,
        checklist,
        drawingData,
    });

    useEffect(() => {
        formRef.current = {
            title,
            category,
            isPinned,
            deadline,
            reminderDays,
            noteType,
            htmlContent,
            checklist,
            drawingData,
        };
    }, [title, category, isPinned, deadline, reminderDays, noteType, htmlContent, checklist, drawingData]);

    useEffect(() => {
        if (!autoFocusTitleOnNew || !canEdit || !isOpen) return;
        const timer = setTimeout(() => {
            titleInputRef.current?.focus();
            setAutoFocusTitleOnNew(false);
        }, 60);
        return () => clearTimeout(timer);
    }, [autoFocusTitleOnNew, canEdit, isOpen]);

    // Parse note content ONLY when modal opens or switches to a different note.
    // Never reset local typing state when a brand-new draft receives its server-assigned UUID.
    useEffect(() => {
        if (externalCloseTimerRef.current) {
            clearTimeout(externalCloseTimerRef.current);
            externalCloseTimerRef.current = null;
        }

        if (!isOpen || !note) {
            if (hasCompletedCloseAnimRef.current || !shouldRenderRef.current) {
                initializedKeyRef.current = null;
                createdNoteIdRef.current = null;
                shouldRenderRef.current = false;
                isClosingRef.current = false;
                setAutoFocusTitleOnNew(false);
                setIsClosing(false);
                setShouldRender(false);
                hasCompletedCloseAnimRef.current = false;
            } else {
                setIsFolderPickerOpen(false);
                isClosingRef.current = true;
                setIsClosing(true);
                externalCloseTimerRef.current = setTimeout(() => {
                    initializedKeyRef.current = null;
                    createdNoteIdRef.current = null;
                    shouldRenderRef.current = false;
                    isClosingRef.current = false;
                    setAutoFocusTitleOnNew(false);
                    setIsClosing(false);
                    setShouldRender(false);
                    externalCloseTimerRef.current = null;
                }, 195);
            }
            return;
        }

        hasCompletedCloseAnimRef.current = false;
        shouldRenderRef.current = true;
        isClosingRef.current = false;
        setShouldRender(true);
        setIsClosing(false);

        const incomingKey = note.id && note.id !== '0' ? note.id : '__new__';

        // If our own POST just created this note and parent updated `note.id`, keep live editor state intact!
        if (initializedKeyRef.current === '__new__' && createdNoteIdRef.current === incomingKey) {
            initializedKeyRef.current = incomingKey;
            const mergedNote: Note = {
                ...(activeNoteRef.current || note),
                ...note,
            };
            activeNoteRef.current = mergedNote;
            setActiveNote(mergedNote);
            return;
        }

        if (initializedKeyRef.current === incomingKey) {
            return;
        }

        initializedKeyRef.current = incomingKey;
        activeNoteRef.current = note;
        setActiveNote(note);
        setAutoFocusTitleOnNew(incomingKey === '__new__' && canEdit);

        const nextTitle = note.title || '';
        const nextCategory: 'regular' | 'task' = note.category || 'regular';
        const nextIsPinned = Boolean(note.is_pinned);
        const nextDeadline = formatDatetimeLocal(note.deadline_at);
        const nextReminderDays = Math.min(30, Math.max(0, note.reminder_days_before ?? (user?.default_reminder_days || 1)));
        const nextDrawingData = note.drawing_data || null;

        let initialFormat: 'text' | 'checklist' | 'drawing' = 'text';
        let nextHtml = '';
        let nextChecklist: ChecklistItem[] = [];

        try {
            if (note.content_json) {
                const parsed = JSON.parse(note.content_json);
                nextHtml = parsed.html || '';
                nextChecklist = Array.isArray(parsed.checklist) ? parsed.checklist : [];

                if (parsed.type === 'text' || parsed.type === 'checklist' || parsed.type === 'drawing') {
                    initialFormat = parsed.type;
                } else if (note.drawing_data) {
                    initialFormat = 'drawing';
                } else if (nextChecklist.length > 0) {
                    initialFormat = 'checklist';
                }
            } else if (note.drawing_data) {
                initialFormat = 'drawing';
            }
        } catch {
            nextHtml = note.content_json || '';
            nextChecklist = [];
            if (note.drawing_data) {
                initialFormat = 'drawing';
            }
        }

        setTitle(nextTitle);
        setCategory(nextCategory);
        setIsPinned(nextIsPinned);
        setAllowPublicUpload(Boolean(note.allow_public_upload));
        setDeadline(nextDeadline);
        setReminderDays(nextReminderDays);
        setDrawingData(nextDrawingData);
        setHtmlContent(nextHtml);
        setChecklist(nextChecklist);
        setNoteType(initialFormat);
        setShowAttachments(false);
        setAutoSaveStatus('idle');
        setSaveErrorMsg(null);
        setIsFolderPickerOpen(false);

        formRef.current = {
            title: nextTitle,
            category: nextCategory,
            isPinned: nextIsPinned,
            deadline: nextDeadline,
            reminderDays: nextReminderDays,
            noteType: initialFormat,
            htmlContent: nextHtml,
            checklist: nextChecklist,
            drawingData: nextDrawingData,
        };

        dirtyVersionRef.current = 0;
        lastSavedVersionRef.current = 0;
        isDirtyRef.current = false;
    }, [note?.id, isOpen]);

    // Keep active note attachments in sync when prop updates
    useEffect(() => {
        if (note?.attachments) {
            if (activeNoteRef.current) {
                activeNoteRef.current = { ...activeNoteRef.current, attachments: note.attachments };
            }
            setActiveNote((prev) =>
                prev
                    ? {
                          ...prev,
                          attachments: note.attachments,
                      }
                    : null
            );
        }
    }, [note?.attachments]);

    // Persist changes to server with single-flight serialization and version tracking
    const persistChanges = async (
        isImmediate = false,
        overrides: Partial<typeof formRef.current> = {}
    ): Promise<boolean> => {
        const currentNote = activeNoteRef.current;
        if (!canEdit || !currentNote) return true;

        if (Object.keys(overrides).length > 0) {
            formRef.current = { ...formRef.current, ...overrides };
            dirtyVersionRef.current += 1;
            isDirtyRef.current = true;
        }

        // Serialize concurrent saves: wait for current in-flight request, then flush newer changes if any
        if (inFlightSaveRef.current) {
            await inFlightSaveRef.current;
            if (dirtyVersionRef.current > lastSavedVersionRef.current) {
                return persistChanges(isImmediate);
            }
            return true;
        }

        const currentVals = { ...formRef.current };
        const latestNote = activeNoteRef.current;
        if (!latestNote) return true;

        const isCurrentNew = !latestNote.id || latestNote.id === '0' || latestNote.id === '';
        const hasContent =
            currentVals.title.trim().length > 0 ||
            currentVals.htmlContent.trim().length > 0 ||
            currentVals.checklist.length > 0 ||
            Boolean(currentVals.drawingData);

        if (isCurrentNew && !isImmediate && !hasContent) {
            isDirtyRef.current = false;
            if (isMountedRef.current) {
                setAutoSaveStatus('idle');
            }
            return true;
        }

        const saveVersion = dirtyVersionRef.current;
        const targetGroupId = latestNote.note_group_id || groups[0]?.id;
        if (!targetGroupId) {
            if (isMountedRef.current) {
                setSaveErrorMsg('Folder tujuan tidak ditemukan.');
                setAutoSaveStatus('error');
            }
            return false;
        }

        const contentJson = JSON.stringify({
            type: currentVals.noteType,
            html: currentVals.htmlContent,
            checklist: currentVals.checklist,
        });

        const safeTitle = (currentVals.title.trim() || 'Catatan Tanpa Judul').slice(0, 255);
        const safeReminderDays = Math.min(30, Math.max(0, Number(currentVals.reminderDays) || 0));

        const payload = {
            note_group_id: targetGroupId,
            title: safeTitle,
            category: currentVals.category,
            is_pinned: currentVals.isPinned,
            content_json: contentJson,
            drawing_data: currentVals.drawingData,
            deadline_at: currentVals.category === 'task' && currentVals.deadline ? currentVals.deadline : null,
            reminder_days_before: currentVals.category === 'task' ? safeReminderDays : 0,
        };

        if (isMountedRef.current) {
            setAutoSaveStatus('saving');
            setSaveErrorMsg(null);
            setIsRequestInFlight(true);
        }

        const runSave = async (): Promise<boolean> => {
            try {
                const url = isCurrentNew ? `/groups/${targetGroupId}/notes` : `/notes/${latestNote.id}`;
                const method = isCurrentNew ? 'POST' : 'PUT';

                const res = await fetch(url, {
                    method,
                    credentials: 'same-origin',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        ...getCsrfHeaders(),
                    },
                    body: JSON.stringify(payload),
                });

                if (res.ok) {
                    const data = await res.json();
                    lastSavedVersionRef.current = Math.max(lastSavedVersionRef.current, saveVersion);
                    const stillDirty = dirtyVersionRef.current > lastSavedVersionRef.current;
                    isDirtyRef.current = stillDirty;

                    if (data.note) {
                        if (isCurrentNew) {
                            createdNoteIdRef.current = data.note.id;
                            activeNoteRef.current = data.note;
                            if (typeof window !== 'undefined' && window.location.search.includes('draft=new')) {
                                const nextUrl = `${window.location.pathname}?note_id=${data.note.id}`;
                                window.history.replaceState(
                                    { ...(window.history.state || {}), noteId: data.note.id },
                                    '',
                                    nextUrl
                                );
                            }
                            if (isMountedRef.current) {
                                setActiveNote(data.note);
                            }
                            if (onNoteCreated) onNoteCreated(data.note);
                        } else {
                            activeNoteRef.current = { ...(activeNoteRef.current || data.note), ...data.note };
                            onNoteUpdated(data.note);
                        }
                    }

                    if (isMountedRef.current) {
                        if (!stillDirty) {
                            setAutoSaveStatus('saved');
                            setLastSavedTime(
                                new Date().toLocaleTimeString('id-ID', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                })
                            );
                            setSaveErrorMsg(null);
                        }
                    }
                    return true;
                }

                let errorMsg = `Gagal menyimpan (${res.status})`;
                try {
                    const errData = await res.json();
                    if (errData?.message) {
                        errorMsg = errData.message;
                    }
                } catch {
                    // ignore JSON parse error
                }
                if (isMountedRef.current) {
                    setSaveErrorMsg(errorMsg);
                    setAutoSaveStatus('error');
                }
                return false;
            } catch {
                if (isMountedRef.current) {
                    setSaveErrorMsg('Koneksi terputus saat menyimpan.');
                    setAutoSaveStatus('error');
                }
                return false;
            } finally {
                if (isMountedRef.current) {
                    setIsRequestInFlight(false);
                }
            }
        };

        const promise = runSave();
        inFlightSaveRef.current = promise;
        const ok = await promise;
        if (inFlightSaveRef.current === promise) {
            inFlightSaveRef.current = null;
        }

        // If user kept typing while request was in flight and this was an immediate flush, save the latest diff now
        if (ok && isImmediate && dirtyVersionRef.current > lastSavedVersionRef.current) {
            return persistChanges(true);
        }

        return ok;
    };

    // Debounced trigger for auto-save
    const triggerAutoSave = (overrides: Partial<typeof formRef.current> = {}) => {
        formRef.current = { ...formRef.current, ...overrides };
        dirtyVersionRef.current += 1;
        isDirtyRef.current = true;

        if (isMountedRef.current) {
            setSaveErrorMsg(null);
            setAutoSaveStatus('saving');
        }

        if (autoSaveTimerRef.current) {
            clearTimeout(autoSaveTimerRef.current);
        }

        autoSaveTimerRef.current = setTimeout(() => {
            persistChanges(false);
        }, 700);
    };

    // Flush any pending or in-flight save cleanly
    const flushSave = async () => {
        if (autoSaveTimerRef.current) {
            clearTimeout(autoSaveTimerRef.current);
            autoSaveTimerRef.current = null;
        }

        if (inFlightSaveRef.current) {
            await inFlightSaveRef.current;
        }

        if (dirtyVersionRef.current > lastSavedVersionRef.current || isDirtyRef.current) {
            await persistChanges(true);
        }
    };

    const flushSaveRef = useRef(flushSave);
    useEffect(() => {
        flushSaveRef.current = flushSave;
    });

    useEffect(() => {
        if (!onRegisterFlush) return;
        if (isOpen) {
            onRegisterFlush(() => flushSaveRef.current());
        } else {
            onRegisterFlush(null);
        }
        return () => {
            onRegisterFlush(null);
        };
    }, [isOpen, onRegisterFlush]);

    // Close handler with smooth exit animation (195ms >= 180ms CSS animation)
    const handleCloseModal = async () => {
        if (isClosingRef.current) return;
        setIsFolderPickerOpen(false);
        isClosingRef.current = true;
        setIsClosing(true);
        await Promise.all([
            flushSave(),
            new Promise((resolve) => setTimeout(resolve, 195)),
        ]);
        hasCompletedCloseAnimRef.current = true;
        onClose();
    };

    const handleCloseModalRef = useRef(handleCloseModal);
    useEffect(() => {
        handleCloseModalRef.current = handleCloseModal;
    });

    // Lock body scroll while modal (including exit animation) is rendered
    useEffect(() => {
        if (!shouldRender) return;
        lockBodyScroll();
        return () => {
            unlockBodyScroll();
        };
    }, [shouldRender]);

    // Close on Escape (only if topmost overlay) & popstate auto-save
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            if (!isTopmostOverlay(overlayRef.current)) return;

            e.preventDefault();
            e.stopPropagation();

            if (isFolderPickerOpenRef.current) {
                setIsFolderPickerOpen(false);
                return;
            }
            handleCloseModalRef.current();
        };
        window.addEventListener('keydown', handleKeyDown);

        const handlePopState = () => {
            flushSaveRef.current();
        };
        window.addEventListener('popstate', handlePopState);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('popstate', handlePopState);
        };
    }, [isOpen]);

    // Copy group / topic name state
    const [hasCopiedGroupName, setHasCopiedGroupName] = useState(false);
    const copyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        return () => {
            if (copyTimeoutRef.current) {
                clearTimeout(copyTimeoutRef.current);
            }
        };
    }, []);

    const fallbackCopyText = (text: string) => {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        textArea.style.top = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
        } catch {
            // ignore
        }
        document.body.removeChild(textArea);
    };

    const handleCopyGroupName = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!groupName) return;

        const textToCopy = groupName;
        if (navigator?.clipboard?.writeText) {
            navigator.clipboard.writeText(textToCopy).catch(() => {
                fallbackCopyText(textToCopy);
            });
        } else {
            fallbackCopyText(textToCopy);
        }

        setHasCopiedGroupName(true);
        if (copyTimeoutRef.current) {
            clearTimeout(copyTimeoutRef.current);
        }
        copyTimeoutRef.current = setTimeout(() => {
            setHasCopiedGroupName(false);
        }, 2000);
    };

    if (!shouldRender || !activeNote) return null;

    // Group and topic label lookup
    const matchedGroup = groups.find((g) => String(g.id) === String(activeNote.note_group_id)) || activeNote.group;
    const resolvedTopicLabel = topicLabel || matchedGroup?.app?.topic_label || 'Topik';
    const groupName =
        groups.find((g) => String(g.id) === String(activeNote.note_group_id))?.name ||
        matchedGroup?.name ||
        activeNote.group?.name ||
        'Grup';

    const attachmentsCount = activeNote.attachments?.length || 0;

    const hasText = Boolean(
        htmlContent &&
        htmlContent.replace(/<p><br\s*\/?>\s*<\/p>|<p>\s*<\/p>|<br\s*\/?>|<[^>]*>/gi, '').trim().length > 0
    );

    const checklistCount = checklist.length;

    let drawingStrokesCount = 0;
    if (drawingData) {
        try {
            const parsed = JSON.parse(drawingData);
            if (Array.isArray(parsed.strokes)) {
                drawingStrokesCount = parsed.strokes.length;
            } else if (Array.isArray(parsed.lines)) {
                drawingStrokesCount = parsed.lines.length;
            }
        } catch {
            if (drawingData.includes('"points"')) {
                drawingStrokesCount = 1;
            }
        }
    }
    const hasDrawing = drawingStrokesCount > 0;

    const handleSelectFolder = async (targetGroupId: string) => {
        if (!activeNote || String(activeNote.note_group_id) === String(targetGroupId)) {
            setIsFolderPickerOpen(false);
            return;
        }

        setIsFolderPickerOpen(false);

        // For new draft note that hasn't been saved to server yet
        if (isNewNote) {
            if (activeNoteRef.current) {
                activeNoteRef.current = { ...activeNoteRef.current, note_group_id: targetGroupId };
            }
            setActiveNote((prev) => (prev ? { ...prev, note_group_id: targetGroupId } : null));
            return;
        }

        // Wait for any in-flight save before moving folder
        if (autoSaveTimerRef.current) {
            clearTimeout(autoSaveTimerRef.current);
            autoSaveTimerRef.current = null;
        }
        if (inFlightSaveRef.current) {
            await inFlightSaveRef.current;
        }

        const latestNote = activeNoteRef.current || activeNote;
        if (activeNoteRef.current) {
            activeNoteRef.current = { ...activeNoteRef.current, note_group_id: targetGroupId };
        }
        setActiveNote((prev) => (prev ? { ...prev, note_group_id: targetGroupId } : null));
        setAutoSaveStatus('saving');
        setSaveErrorMsg(null);
        setIsRequestInFlight(true);

        const saveVersion = dirtyVersionRef.current;

        try {
            const currentVals = { ...formRef.current };
            const contentJson = JSON.stringify({
                type: currentVals.noteType,
                html: currentVals.htmlContent,
                checklist: currentVals.checklist,
            });

            const safeTitle = (currentVals.title.trim() || 'Catatan Tanpa Judul').slice(0, 255);
            const safeReminderDays = Math.min(30, Math.max(0, Number(currentVals.reminderDays) || 0));

            const payload = {
                note_group_id: targetGroupId,
                title: safeTitle,
                category: currentVals.category,
                is_pinned: currentVals.isPinned,
                content_json: contentJson,
                drawing_data: currentVals.drawingData,
                deadline_at: currentVals.category === 'task' && currentVals.deadline ? currentVals.deadline : null,
                reminder_days_before: currentVals.category === 'task' ? safeReminderDays : 0,
            };

            const res = await fetch(`/notes/${latestNote.id}`, {
                method: 'PUT',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...getCsrfHeaders(),
                },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                const data = await res.json();
                lastSavedVersionRef.current = Math.max(lastSavedVersionRef.current, saveVersion);
                isDirtyRef.current = dirtyVersionRef.current > lastSavedVersionRef.current;
                if (isMountedRef.current) {
                    setAutoSaveStatus('saved');
                    setLastSavedTime(
                        new Date().toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                        })
                    );
                }
                if (data.note) {
                    activeNoteRef.current = { ...(activeNoteRef.current || data.note), ...data.note };
                    if (isMountedRef.current) {
                        setActiveNote(data.note);
                    }
                    if (onNoteUpdated) onNoteUpdated(data.note);
                }
            } else {
                if (isMountedRef.current) {
                    setSaveErrorMsg(`Gagal memindahkan folder (${res.status})`);
                    setAutoSaveStatus('error');
                }
            }
        } catch {
            if (isMountedRef.current) {
                setSaveErrorMsg('Koneksi terputus saat memindahkan folder.');
                setAutoSaveStatus('error');
            }
        } finally {
            if (isMountedRef.current) {
                setIsRequestInFlight(false);
            }
        }
    };

    const currentGroup = groups.find((g) => String(g.id) === String(activeNote?.note_group_id));
    const isNotePubliclyShared = Boolean(
        activeNote?.is_public || currentGroup?.is_public || isAppPublic
    );
    const canUploadAttachments = canEdit || (Boolean(allowPublicUpload) && isNotePubliclyShared);

    const handleTogglePublicUpload = async (nextValue: boolean) => {
        if (!activeNote || !activeNote.id || activeNote.id === '0' || !canManageTaskUpload) return;

        const prevValue = allowPublicUpload;
        setAllowPublicUpload(nextValue);

        try {
            const res = await fetch(`/notes/${activeNote.id}`, {
                method: 'PUT',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...getCsrfHeaders(),
                },
                body: JSON.stringify({
                    allow_public_upload: nextValue,
                }),
            });

            if (res.ok) {
                const data = await res.json();
                if (data.note) {
                    const merged = { ...(activeNoteRef.current || activeNote), ...data.note };
                    activeNoteRef.current = merged;
                    setActiveNote(merged);
                    setAllowPublicUpload(Boolean(merged.allow_public_upload));
                    onNoteUpdated(merged);
                }
            } else {
                setAllowPublicUpload(prevValue);
            }
        } catch {
            setAllowPublicUpload(prevValue);
        }
    };

    const modalContent = (
        <div
            ref={overlayRef}
            data-aksara-overlay="true"
            data-aksara-exiting={isClosing ? 'true' : undefined}
            role="dialog"
            aria-modal="true"
            className={`fixed inset-0 z-50 flex overscroll-contain ${
                isClosing ? 'aksara-backdrop-exit pointer-events-none' : 'aksara-backdrop-enter'
            } ${
                isFullscreen
                    ? 'p-0 bg-white items-stretch justify-stretch'
                    : 'items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 bg-neutral-950/50 backdrop-blur-[2px]'
            }`}
            onClick={handleCloseModal}
        >
            {/* Modal Dialog Container */}
            <div
                className={`w-full bg-white flex flex-col transition-[max-width,max-height,border-radius] duration-200 ease-out ${
                    isClosing ? 'aksara-modal-exit' : 'aksara-modal-enter'
                } ${
                    isFullscreen
                        ? 'h-full max-w-none max-h-none border-none shadow-none rounded-none'
                        : 'max-w-4xl rounded-t-2xl sm:rounded-2xl border-t-[1.5px] border-x-[1.5px] sm:border-[1.5px] border-neutral-900 border-b-0 sm:border-b-[1.5px] shadow-[0px_-4px_0px_0px_rgba(23,23,23,1)] sm:shadow-[5px_5px_0px_0px_rgba(23,23,23,1)] max-h-[90vh] sm:max-h-[92vh] overflow-hidden'
                }`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Mobile Drag Handle Indicator */}
                {!isFullscreen && (
                    <div className="w-12 h-1.5 bg-neutral-300 rounded-full mx-auto my-2.5 sm:hidden shrink-0" />
                )}

                {/* Header Bar */}
                <div className="p-3 sm:p-4 border-b-[1.5px] border-neutral-900/20 bg-[#FAF8F4] shrink-0 space-y-2.5 select-none">
                    {/* Responsive Header Row(s): Mobile stacks 2 rows (folder on top, actions below); Desktop keeps 1 row */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        {/* Mobile Top Row / Desktop Left: Folder Topic Name + Salin + Pindah/Ganti */}
                        <div className="flex items-center justify-between gap-2 min-w-0 w-full sm:w-auto">
                            <div className="flex items-center gap-1.5 min-w-0 flex-1 select-text">
                                <Folder className="w-3.5 h-3.5 text-black shrink-0" />
                                <span className="text-[11px] sm:text-xs font-bold text-neutral-600 uppercase shrink-0 select-text cursor-default">
                                    {resolvedTopicLabel}:
                                </span>
                                {isNewNote ? (
                                    <select
                                        value={activeNote.note_group_id}
                                        onChange={(e) => {
                                            const nextGroupId = e.target.value;
                                            if (activeNoteRef.current) {
                                                activeNoteRef.current = { ...activeNoteRef.current, note_group_id: nextGroupId };
                                            }
                                            setActiveNote((prev) =>
                                                prev ? { ...prev, note_group_id: nextGroupId } : prev
                                            );
                                        }}
                                        className="text-[11px] sm:text-xs font-heading font-black uppercase bg-white border border-black px-1.5 py-0.5 focus:outline-none cursor-pointer max-w-[140px] sm:max-w-none truncate"
                                    >
                                        {groups.map((g) => (
                                            <option key={g.id} value={g.id}>
                                                {g.name}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <span
                                        className="text-black font-black text-xs uppercase truncate max-w-[180px] sm:max-w-none select-text cursor-text selection:bg-[#FFE57F] selection:text-black"
                                        title={groupName}
                                    >
                                        {groupName}
                                    </span>
                                )}
                            </div>

                            {/* Folder Action Buttons: Salin & Pindah (Placed right next to each other!) */}
                            <div className="flex items-center gap-1 shrink-0">
                                {!isNewNote && groupName && (
                                    <button
                                        type="button"
                                        onClick={handleCopyGroupName}
                                        className={`px-1.5 py-0.5 border border-black transition-all shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 shrink-0 cursor-pointer flex items-center gap-1 ${
                                            hasCopiedGroupName
                                                ? 'bg-[#A6E3A1] text-black font-bold'
                                                : 'bg-white hover:bg-[#FFDC58] text-black'
                                        }`}
                                        title={hasCopiedGroupName ? 'Nama tersalin!' : `Salin nama ${resolvedTopicLabel.toLowerCase()}`}
                                        aria-label={`Salin nama ${resolvedTopicLabel.toLowerCase()}`}
                                    >
                                        {hasCopiedGroupName ? (
                                            <>
                                                <Check className="w-3 h-3 text-black stroke-[3]" />
                                                <span className="text-[10px] font-black uppercase font-heading hidden sm:inline">
                                                    Tersalin
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-3 h-3 text-black" />
                                                <span className="text-[10px] font-black uppercase font-heading hidden sm:inline">
                                                    Salin
                                                </span>
                                            </>
                                        )}
                                    </button>
                                )}

                                {canEdit && groups && groups.length > 0 && (
                                    <div className="relative" ref={folderPickerRef}>
                                        <button
                                            type="button"
                                            onClick={() => setIsFolderPickerOpen((prev) => !prev)}
                                            className={`px-1.5 py-0.5 border border-black transition-all shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 shrink-0 cursor-pointer flex items-center gap-1 ${
                                                isFolderPickerOpen
                                                    ? 'bg-[#FFDC58] text-black font-bold'
                                                    : 'bg-white hover:bg-[#FFDC58] text-black'
                                            }`}
                                            title={`Pindah atau ganti ${resolvedTopicLabel.toLowerCase()}`}
                                            aria-label={`Pindah atau ganti ${resolvedTopicLabel.toLowerCase()}`}
                                        >
                                            <FolderInput className="w-3 h-3 text-black" />
                                            <span className="text-[10px] font-black uppercase font-heading hidden sm:inline">
                                                Pindah
                                            </span>
                                        </button>

                                        {/* Dropdown Menu for selecting new folder */}
                                        {isFolderPickerOpen && (
                                            <div className="absolute right-0 sm:left-0 sm:right-auto mt-1 w-60 sm:w-64 bg-white rounded-xl border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] z-50 p-2 aksara-dropdown-enter">
                                                <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-black">
                                                    <div className="flex items-center gap-1.5 text-[11px] font-black uppercase font-heading text-black">
                                                        <Folder className="w-3.5 h-3.5" />
                                                        <span>Pindah {resolvedTopicLabel}</span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => setIsFolderPickerOpen(false)}
                                                        className="p-0.5 hover:bg-neutral-100 text-black border border-transparent hover:border-black cursor-pointer"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>

                                                <div className="max-h-48 overflow-y-auto space-y-1 pr-0.5">
                                                    {groups.map((g) => {
                                                        const isSelected = String(g.id) === String(activeNote.note_group_id);
                                                        return (
                                                            <button
                                                                key={g.id}
                                                                type="button"
                                                                onClick={() => handleSelectFolder(g.id)}
                                                                className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 text-left border transition-all text-xs cursor-pointer ${
                                                                    isSelected
                                                                        ? 'bg-[#FFDC58] border-black font-black text-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]'
                                                                        : 'bg-white hover:bg-neutral-100 border-transparent hover:border-black text-neutral-800'
                                                                }`}
                                                            >
                                                                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                                                    <span
                                                                        className="w-2.5 h-2.5 rounded-full border border-black shrink-0"
                                                                        style={{ backgroundColor: g.color || '#FFDC58' }}
                                                                    />
                                                                    <span className="truncate uppercase font-heading font-bold text-[11px]">
                                                                        {g.name}
                                                                    </span>
                                                                </div>
                                                                {isSelected && (
                                                                    <Check className="w-3.5 h-3.5 text-black stroke-[3] shrink-0" />
                                                                )}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Mobile Lower Row / Desktop Right: Auto-Save Status (Left on mobile) & Action Buttons (Right) */}
                        <div className="flex items-center justify-between sm:justify-end gap-1 w-full sm:w-auto pt-1.5 sm:pt-0 border-t border-neutral-200/60 sm:border-t-0 shrink-0">
                            {/* Auto-Save Indicator */}
                            <div className="flex items-center">
                                {autoSaveStatus === 'saving' && (
                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase bg-amber-100 text-amber-900 border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                                        <span>Menyimpan...</span>
                                    </span>
                                )}

                                {autoSaveStatus === 'saved' && (
                                    <span
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase bg-[#D4FF32] text-black border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                                        title={lastSavedTime ? `Tersimpan ${lastSavedTime}` : ''}
                                    >
                                        <Check className="w-3 h-3 text-black" />
                                        <span>Tersimpan</span>
                                    </span>
                                )}

                                {autoSaveStatus === 'error' && (
                                    <button
                                        type="button"
                                        onClick={() => flushSave()}
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase bg-rose-100 hover:bg-rose-200 text-rose-900 border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                                        title={saveErrorMsg || 'Gagal menyimpan catatan. Klik untuk mencoba lagi.'}
                                    >
                                        <AlertCircle className="w-3 h-3 text-rose-700" />
                                        <span>Gagal simpan</span>
                                        <RefreshCw className="w-2.5 h-2.5 text-rose-700 ml-0.5" />
                                    </button>
                                )}
                            </div>

                            {/* Action Buttons: Collab, Share, Trash, Pin, Fullscreen, Close */}
                            <div className="flex items-center gap-1">
                                {canEdit && !isNewNote && (
                                    <div className="flex items-center gap-1 sm:border-l sm:border-neutral-300 sm:pl-1 aksara-panel-enter">
                                        {onOpenCollab && (
                                            <button
                                                type="button"
                                                onClick={() => onOpenCollab(activeNote)}
                                                className="p-1 sm:p-1.5 border border-black bg-white hover:bg-[#A388EE] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                                                title="Kolaborator Catatan"
                                            >
                                                <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black" />
                                            </button>
                                        )}

                                        {onOpenShare && (
                                            <button
                                                type="button"
                                                onClick={() => onOpenShare(activeNote)}
                                                className="p-1 sm:p-1.5 border border-black bg-white hover:bg-[#69D2E7] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                                                title="Bagikan Catatan"
                                            >
                                                <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black" />
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (confirm('Apakah Anda yakin ingin menghapus catatan ini?')) {
                                                    onDeleteNote(activeNote.id);
                                                    onClose();
                                                }
                                            }}
                                            className="p-1 sm:p-1.5 border border-black bg-white hover:bg-rose-100 text-rose-600 transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                                            title="Hapus Catatan"
                                        >
                                            <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        </button>
                                    </div>
                                )}

                                {/* Pin / Unpin Toggle (Only if canEdit) */}
                                {canEdit && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const nextPin = !isPinned;
                                            setIsPinned(nextPin);
                                            triggerAutoSave({ isPinned: nextPin });
                                        }}
                                        className={`p-1 sm:p-1.5 border border-black transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer ${
                                            isPinned ? 'bg-[#FFDC58] text-black font-bold' : 'bg-white hover:bg-neutral-100 text-neutral-600'
                                        }`}
                                        title={isPinned ? 'Lepaskan Sematan (Unpin)' : 'Sematkan Catatan (Pin)'}
                                    >
                                        <Pin className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isPinned ? 'fill-black' : ''}`} />
                                    </button>
                                )}

                                {/* Fullscreen Toggle */}
                                <button
                                    type="button"
                                    onClick={() => setIsFullscreen(!isFullscreen)}
                                    className="p-1 sm:p-1.5 border border-black bg-white hover:bg-[#FFDC58] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                                    title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
                                >
                                    {isFullscreen ? (
                                        <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black" />
                                    ) : (
                                        <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black" />
                                    )}
                                </button>

                                {/* Close button [X] */}
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="p-1 sm:p-1.5 border-2 border-black bg-white hover:bg-rose-100 hover:text-rose-600 transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer ml-0.5"
                                    title="Tutup (Esc)"
                                >
                                    <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Row 2: Aktifkan Deadline (Left) & Simpan (Right) */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-neutral-200/80">
                        {canEdit ? (
                            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none bg-white rounded-lg border-[1.5px] border-neutral-900 px-2.5 py-1 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)] hover:bg-neutral-50 transition-colors shrink-0">
                                <input
                                    type="checkbox"
                                    checked={category === 'task'}
                                    onChange={(e) => {
                                        const checked = e.target.checked;
                                        if (checked) {
                                            setCategory('task');
                                            let dl = deadline;
                                            if (!dl) {
                                                const defaultDate = new Date();
                                                defaultDate.setDate(defaultDate.getDate() + 3);
                                                defaultDate.setHours(23, 59, 0, 0);
                                                dl = formatDatetimeLocal(defaultDate);
                                                setDeadline(dl);
                                            }
                                            triggerAutoSave({ category: 'task', deadline: dl });
                                        } else {
                                            setCategory('regular');
                                            setDeadline('');
                                            triggerAutoSave({ category: 'regular', deadline: '' });
                                        }
                                    }}
                                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 accent-neutral-900 cursor-pointer"
                                />
                                <span className="text-[11px] sm:text-xs font-heading font-bold text-neutral-900 flex items-center gap-1">
                                    <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-neutral-900" />
                                    Aktifkan Deadline
                                </span>
                            </label>
                        ) : (
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 border border-neutral-900/30 text-[10px] font-bold text-neutral-700 tracking-wide">
                                    Read-Only (Hanya Baca)
                                </span>
                                {canUploadAttachments && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#ECFCCB] border border-neutral-900 text-[10px] font-bold text-neutral-900 tracking-wide">
                                        Mode Tugas (Bisa Upload Berkas)
                                    </span>
                                )}
                                {(category === 'task' || Boolean(deadline)) && (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 rounded-full border border-rose-300 px-2.5 py-0.5">
                                        <Clock className="w-3 h-3 text-rose-600" />
                                        Deadline
                                    </span>
                                )}
                            </div>
                        )}

                        {canEdit && (
                            <NeoButton
                                type="button"
                                variant="yellow"
                                size="sm"
                                onClick={() => flushSave()}
                                disabled={isRequestInFlight}
                                className="shrink-0"
                            >
                                <Check className="w-3.5 h-3.5 mr-1" />
                                {isRequestInFlight ? 'Menyimpan...' : 'Simpan'}
                            </NeoButton>
                        )}
                    </div>
                </div>

                {/* Modal Body */}
                <div
                    className={`flex-1 ${
                        isFullscreen
                            ? 'p-3 sm:p-6 flex flex-col min-h-0 w-full space-y-3 overflow-hidden'
                            : 'p-3 sm:p-5 overflow-y-auto space-y-3 sm:space-y-4'
                    }`}
                >
                    {/* 1. Pilih Tipe Format */}
                    <div className="shrink-0 grid grid-cols-4 rounded-xl overflow-hidden border-[1.5px] border-neutral-900 bg-white select-none shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] divide-x-[1.5px] divide-neutral-900">
                        <button
                            type="button"
                            onClick={() => {
                                setNoteType('text');
                                setShowAttachments(false);
                                triggerAutoSave({ noteType: 'text' });
                            }}
                            className={`py-2 px-1 font-heading font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                                noteType === 'text' && !showAttachments ? 'bg-[#FFE066]' : 'bg-white hover:bg-neutral-50'
                            }`}
                            title={hasText ? 'Ada isi teks' : 'Teks catatan'}
                        >
                            <FileText className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Teks</span>
                            {hasText && (
                                <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-neutral-900 text-white rounded-full shrink-0 leading-none">
                                    Ada
                                </span>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setNoteType('checklist');
                                setShowAttachments(false);
                                triggerAutoSave({ noteType: 'checklist' });
                            }}
                            className={`py-2 px-1 font-heading font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                                noteType === 'checklist' && !showAttachments ? 'bg-[#BDEFD0]' : 'bg-white hover:bg-neutral-50'
                            }`}
                            title={checklistCount > 0 ? `${checklistCount} item checklist` : 'Checklist'}
                        >
                            <CheckSquare className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Checklist</span>
                            {checklistCount > 0 && (
                                <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-neutral-900 text-white rounded-full shrink-0 leading-none">
                                    {checklistCount}
                                </span>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setNoteType('drawing');
                                setShowAttachments(false);
                                triggerAutoSave({ noteType: 'drawing' });
                            }}
                            className={`py-2 px-1 font-heading font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                                noteType === 'drawing' && !showAttachments ? 'bg-[#D7CCFA]' : 'bg-white hover:bg-neutral-50'
                            }`}
                            title={hasDrawing ? 'Ada sketsa coretan' : 'Sketsa'}
                        >
                            <PenTool className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Sketsa</span>
                            {hasDrawing && (
                                <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-neutral-900 text-white rounded-full shrink-0 leading-none">
                                    Ada
                                </span>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowAttachments(!showAttachments)}
                            className={`py-2 px-1 font-heading font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                                showAttachments ? 'bg-[#BDEEF9]' : 'bg-[#FAF8F4] hover:bg-neutral-100'
                            }`}
                            title={attachmentsCount > 0 ? `${attachmentsCount} berkas lampiran` : 'Buka / Tutup Lampiran Berkas'}
                        >
                            <Paperclip className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Berkas</span>
                            {attachmentsCount > 0 && (
                                <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-neutral-900 text-white rounded-full shrink-0 leading-none">
                                    {attachmentsCount}
                                </span>
                            )}
                        </button>
                    </div>

                    {/* 2. Baru Isi Judul */}
                    <div className="shrink-0">
                        <input
                            ref={titleInputRef}
                            type="text"
                            value={title}
                            maxLength={255}
                            readOnly={!canEdit}
                            onChange={(e) => {
                                if (!canEdit) return;
                                setTitle(e.target.value);
                                triggerAutoSave({ title: e.target.value });
                            }}
                            placeholder="Judul catatan..."
                            className={`w-full text-base sm:text-xl font-heading font-bold rounded-xl border-[1.5px] border-neutral-900 px-3 py-2.5 bg-[#FAF8F4] focus:bg-white focus:outline-none shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] tracking-tight box-border ${
                                !canEdit ? 'cursor-default select-text' : ''
                            }`}
                        />
                    </div>

                    {/* 3. Panel Deadline */}
                    {(category === 'task' || Boolean(deadline)) && (
                        <div className="shrink-0 p-2.5 sm:p-3 rounded-xl bg-[#FFF3D6] border-[1.5px] border-neutral-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] max-w-full overflow-hidden aksara-panel-enter">
                            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                                <span className="text-[11px] sm:text-xs font-black uppercase text-black flex items-center gap-1 shrink-0">
                                    <Clock className="w-3.5 h-3.5" />
                                    Tenggat:
                                </span>
                                <input
                                    type="datetime-local"
                                    value={deadline}
                                    readOnly={!canEdit}
                                    disabled={!canEdit}
                                    onChange={(e) => {
                                        if (!canEdit) return;
                                        setDeadline(e.target.value);
                                        triggerAutoSave({ deadline: e.target.value });
                                    }}
                                    className={`text-xs bg-white border border-black px-1.5 py-1 font-bold focus:outline-none max-w-full flex-1 sm:flex-initial ${
                                        !canEdit ? 'cursor-default opacity-90' : ''
                                    }`}
                                />
                            </div>

                            {canEdit && (
                                <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
                                    <span className="text-[11px] sm:text-xs font-bold text-neutral-700 shrink-0">Pengingat:</span>
                                    <select
                                        value={reminderDays}
                                        onChange={(e) => {
                                            const days = Number(e.target.value);
                                            setReminderDays(days);
                                            triggerAutoSave({ reminderDays: days });
                                        }}
                                        className="text-xs bg-white border border-black px-1.5 py-1 font-bold focus:outline-none flex-1 sm:flex-initial"
                                    >
                                        <option value={1}>1 hari sebelumnya</option>
                                        <option value={2}>2 hari sebelumnya</option>
                                        <option value={3}>3 hari sebelumnya</option>
                                        <option value={7}>7 hari sebelumnya</option>
                                    </select>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 4. Ruang Kerja Editor Berdasarkan Tipe Terpilih atau Lampiran */}
                    {showAttachments ? (
                        <div key="panel-attachments" className="border-2 border-black p-3 sm:p-4 bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] aksara-panel-enter">
                            {Boolean(activeNote.id && activeNote.id !== '0') ? (
                                <AttachmentsManager
                                    noteId={activeNote.id}
                                    attachments={activeNote.attachments || []}
                                    canEdit={canEdit}
                                    canUpload={canUploadAttachments}
                                    canDelete={canEdit}
                                    allowPublicUpload={allowPublicUpload}
                                    canTogglePublicUpload={canManageTaskUpload}
                                    isNotePubliclyShared={isNotePubliclyShared}
                                    onTogglePublicUpload={handleTogglePublicUpload}
                                    onAttachmentsUpdated={(nextAttachments) => {
                                        const updated = {
                                            ...(activeNoteRef.current || activeNote),
                                            attachments: nextAttachments,
                                        };
                                        activeNoteRef.current = updated;
                                        setActiveNote(updated);
                                        onNoteUpdated(updated);
                                    }}
                                    settings={systemSettings}
                                />
                            ) : (
                                <div className="p-6 text-center space-y-3 bg-[#FFFDF8] border-2 border-dashed border-black">
                                    <Paperclip className="w-8 h-8 text-neutral-400 mx-auto" />
                                    <p className="text-xs sm:text-sm font-bold text-neutral-700">
                                        Simpan catatan terlebih dahulu untuk mengunggah berkas lampiran.
                                    </p>
                                    {canEdit && (
                                        <NeoButton
                                            type="button"
                                            variant="yellow"
                                            size="sm"
                                            onClick={async () => {
                                                await persistChanges(true);
                                            }}
                                        >
                                            Simpan Catatan Sekarang
                                        </NeoButton>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div key={`panel-${noteType}`} className={`w-full aksara-panel-enter ${isFullscreen ? 'flex-1 min-h-0 flex flex-col' : ''}`}>
                            {noteType === 'text' && (
                                <div className={isFullscreen ? 'flex-1 min-h-0 flex flex-col' : ''}>
                                    <RichTextEditor
                                        value={htmlContent}
                                        content={htmlContent}
                                        onChange={(newHtml) => {
                                            setHtmlContent(newHtml);
                                            triggerAutoSave({ htmlContent: newHtml });
                                        }}
                                        editable={canEdit}
                                        placeholder="Ketik teks catatan Anda di sini..."
                                        className={isFullscreen ? 'flex-1 min-h-0' : 'min-h-[260px]'}
                                    />
                                </div>
                            )}

                            {noteType === 'checklist' && (
                                <ChecklistEditor
                                    items={checklist}
                                    onChange={(newChecklist) => {
                                        setChecklist(newChecklist);
                                        triggerAutoSave({ checklist: newChecklist });
                                    }}
                                    editable={canEdit}
                                    className="min-h-[220px]"
                                />
                            )}

                            {noteType === 'drawing' && (
                                <DrawingCanvas
                                    value={drawingData}
                                    drawingData={drawingData}
                                    onChange={(newData) => {
                                        setDrawingData(newData);
                                        triggerAutoSave({ drawingData: newData });
                                    }}
                                    editable={canEdit}
                                />
                            )}
                        </div>
                    )}

                    {/* Personal Reminder for Viewers when Read-Only */}
                    {!canEdit && Boolean(activeNote.id && activeNote.id !== '0') && (
                        <div className="pt-2">
                            <PersonalNoteReminder note={activeNote} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    if (typeof document !== 'undefined') {
        return createPortal(modalContent, document.body);
    }

    return modalContent;
}
