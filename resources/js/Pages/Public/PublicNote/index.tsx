import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, usePage, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Globe, X, Bookmark, BookmarkCheck, ExternalLink, Users } from 'lucide-react';
import { PageProps } from '@/types';
import { PublicNoteProps } from './types';
import PublicNoteContent from './components/PublicNoteContent';
import KeepNoteModal from '@/Pages/Member/NoteEditor/components/KeepNoteModal';
import { useModalPresence, useOverlayEscape } from '@/utils/useModalPresence';
import { getCsrfToken } from '@/utils/csrf';

export default function PublicNote({
    note,
    app,
    groups,
    user_reminder,
    is_saved = false,
    can_edit = false,
    is_owner = false,
    is_collaborator = false,
    share_public_token,
}: PublicNoteProps) {
    const { auth, system_settings } = usePage<PageProps>().props;
    const user = auth?.user;

    const [localNote, setLocalNote] = useState(note);
    const [savedState, setSavedState] = useState<boolean>(Boolean(is_saved));
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);

    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [previewPdf, setPreviewPdf] = useState<{ id?: string; url: string; name: string } | null>(null);
    const lastPreviewImageRef = useRef<string | null>(null);
    const lastPreviewPdfRef = useRef<{ id?: string; url: string; name: string } | null>(null);
    if (previewImage) lastPreviewImageRef.current = previewImage;
    if (previewPdf) lastPreviewPdfRef.current = previewPdf;

    const imageOverlayRef = useRef<HTMLDivElement>(null);
    const pdfOverlayRef = useRef<HTMLDivElement>(null);
    const { shouldRender: shouldRenderImage, isExiting: isExitingImage } = useModalPresence(Boolean(previewImage));
    const { shouldRender: shouldRenderPdf, isExiting: isExitingPdf } = useModalPresence(Boolean(previewPdf));

    useOverlayEscape(shouldRenderImage, imageOverlayRef, () => setPreviewImage(null), !isExitingImage && Boolean(previewImage));
    useOverlayEscape(shouldRenderPdf, pdfOverlayRef, () => setPreviewPdf(null), !isExitingPdf && Boolean(previewPdf));

    const localNoteRef = useRef(localNote);
    useEffect(() => { localNoteRef.current = localNote; }, [localNote]);
    const flushKeepModalRef = useRef<(() => Promise<void>) | null>(null);

    useEffect(() => {
        setLocalNote(note);
    }, [note]);

    useEffect(() => {
        setSavedState(Boolean(is_saved));
    }, [is_saved]);

    const handleToggleSave = async () => {
        if (!user) {
            router.visit(route('login'));
            return;
        }
        if (isSaving) return;
        setIsSaving(true);
        const nextState = !savedState;
        setSavedState(nextState);

        try {
            const csrfToken = getCsrfToken();
            if (nextState) {
                await fetch('/saved-links', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    body: JSON.stringify({
                        item_type: 'note',
                        item_id: localNote.id,
                        public_token: share_public_token || localNote.public_token,
                        share_url: typeof window !== 'undefined' ? window.location.pathname + window.location.search : undefined,
                    }),
                });
            } else {
                await fetch('/saved-links', {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    body: JSON.stringify({
                        item_type: 'note',
                        item_id: localNote.id,
                    }),
                });
            }
        } catch {
            setSavedState(!nextState);
        } finally {
            setIsSaving(false);
        }
    };

    const parseContent = () => {
        try {
            return localNote.content_json ? JSON.parse(localNote.content_json) : { html: '', checklist: [] };
        } catch {
            return { html: localNote.content_json || '', checklist: [] };
        }
    };

    const parseDrawing = () => {
        try {
            return localNote.drawing_data ? JSON.parse(localNote.drawing_data) : null;
        } catch {
            return null;
        }
    };

    const content = parseContent();
    const drawing = parseDrawing();

    const handleToggleChecklist = async (itemId: string) => {
        if (!can_edit) return;
        const currentChecklist = content.checklist || [];
        const nextChecklist = currentChecklist.map((item: any) =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
        );
        const nextContentJson = JSON.stringify({
            ...content,
            checklist: nextChecklist,
        });

        // Optimistic update
        setLocalNote((prev) => ({
            ...prev,
            content_json: nextContentJson,
        }));

        try {
            const csrfToken = getCsrfToken();
            await fetch(`/notes/${localNote.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: JSON.stringify({
                    content_json: nextContentJson,
                }),
            });
        } catch {
            // Revert on error
            setLocalNote((prev) => ({
                ...prev,
                content_json: localNote.content_json,
            }));
        }
    };

    const resolvedGroups = groups && groups.length > 0 ? groups : (localNote.group ? [localNote.group] : []);

    return (
        <PublicLayout title={is_collaborator ? `[Kolaborasi] ${localNote.title}` : `[Publik] ${localNote.title}`}>
            {/* Banner Header */}
            <div className="bg-[#DCF6FC] border-b-[1.5px] border-neutral-900 px-3 sm:px-4 py-2.5 sm:py-3">
                <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
                    <div className="flex items-center gap-2 min-w-0">
                        {is_collaborator ? (
                            <Users className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-900 shrink-0" />
                        ) : (
                            <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-900 shrink-0" />
                        )}
                        <span className="font-heading font-bold text-xs sm:text-sm truncate text-neutral-900">
                            {is_collaborator ? 'Kolaborasi Catatan' : 'Catatan Publik Mandiri'}
                        </span>
                        {is_collaborator && (
                            <span className="px-2 py-0.5 rounded-full bg-[#BDEFD0] border border-neutral-900 text-[10px] font-bold text-neutral-900 shrink-0">
                                Akses Penuh
                            </span>
                        )}
                        {localNote.group?.name && (
                            <span className="hidden sm:inline text-xs font-medium text-neutral-700 truncate">
                                &bull; {localNote.group.name}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
                        <span className="text-xs font-medium text-neutral-700">
                            Oleh: {localNote.group?.app?.owner?.name || 'Pemilik'}
                        </span>

                        {/* Save Bookmark Button */}
                        {user && (
                            <button
                                type="button"
                                onClick={handleToggleSave}
                                disabled={isSaving}
                                className={`h-8 px-2.5 rounded-xl border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] active:translate-x-0.5 active:translate-y-0.5 text-neutral-900 cursor-pointer transition-all flex items-center gap-1.5 text-xs font-heading font-bold ${
                                    savedState
                                        ? 'bg-[#BDEFD0] hover:bg-[#a9e8c1]'
                                        : 'bg-white hover:bg-[#FFE066]'
                                }`}
                                title={savedState ? 'Link tersimpan di Ruang Kerja Anda (Klik untuk menghapus)' : 'Simpan link ini ke Ruang Kerja Saya'}
                            >
                                {savedState ? (
                                    <>
                                        <BookmarkCheck className="w-3.5 h-3.5 text-neutral-900 stroke-[2.25]" />
                                        <span>Tersimpan</span>
                                    </>
                                ) : (
                                    <>
                                        <Bookmark className="w-3.5 h-3.5 text-neutral-900 stroke-[2.25]" />
                                        <span>Simpan Link</span>
                                    </>
                                )}
                            </button>
                        )}

                        {/* Owner shortcut to open in full workspace */}
                        {is_owner && localNote.group?.note_app_id && (
                            <Link
                                href={`/app/${localNote.group.note_app_id}?note_id=${localNote.id}`}
                                className="h-8 px-2.5 rounded-xl bg-white hover:bg-[#FFE066] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] active:translate-x-0.5 active:translate-y-0.5 text-neutral-900 cursor-pointer transition-all flex items-center gap-1.5 text-xs font-heading font-bold"
                                title="Buka di Ruang Kerja Saya"
                            >
                                <ExternalLink className="w-3.5 h-3.5 text-neutral-900" />
                                <span className="hidden sm:inline">Buka di Workspace</span>
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-8 flex-1 w-full">
                <PublicNoteContent
                    note={localNote}
                    content={content}
                    drawing={drawing}
                    userReminder={user_reminder}
                    canEdit={can_edit}
                    canManageTaskUpload={Boolean(is_owner || is_collaborator)}
                    systemSettings={system_settings}
                    onTogglePublicUpload={async (nextValue) => {
                        const prevValue = Boolean(localNote.allow_public_upload);
                        setLocalNote((prev) => ({ ...prev, allow_public_upload: nextValue }));
                        try {
                            const csrfToken = getCsrfToken();
                            const res = await fetch(`/notes/${localNote.id}`, {
                                method: 'PUT',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Accept': 'application/json',
                                    'X-CSRF-TOKEN': csrfToken,
                                    'X-Requested-With': 'XMLHttpRequest',
                                },
                                body: JSON.stringify({ allow_public_upload: nextValue }),
                            });
                            if (res.ok) {
                                const data = await res.json();
                                if (data.note) {
                                    setLocalNote(data.note);
                                    router.flushAll();
                                }
                            } else {
                                setLocalNote((prev) => ({ ...prev, allow_public_upload: prevValue }));
                            }
                        } catch {
                            setLocalNote((prev) => ({ ...prev, allow_public_upload: prevValue }));
                        }
                    }}
                    onAttachmentsUpdated={(nextAttachments) => {
                        setLocalNote((prev) => ({
                            ...prev,
                            attachments: nextAttachments,
                        }));
                        router.flushAll();
                    }}
                    onPreviewImage={(img) => setPreviewImage(img)}
                    onPreviewPdf={(pdf) => setPreviewPdf(pdf)}
                    onToggleChecklist={handleToggleChecklist}
                    onOpenEdit={() => setIsEditModalOpen(true)}
                />
            </div>

            {/* Modal for Editing if user has edit permission */}
            {can_edit && (
                <KeepNoteModal
                    note={localNote}
                    isOpen={isEditModalOpen}
                    onClose={() => {
                        setIsEditModalOpen(false);
                        router.replace({
                            preserveState: true,
                            preserveScroll: true,
                            props: (currentProps) => ({
                                ...currentProps,
                                note: localNoteRef.current,
                                flash: { id: null, success: null, error: null, info: null },
                            }),
                        });
                    }}
                    groups={resolvedGroups}
                    canEdit={can_edit}
                    user={user}
                    systemSettings={system_settings}
                    canManageTaskUpload={Boolean(is_owner || is_collaborator)}
                    isAppPublic={Boolean(app?.is_public)}
                    onNoteUpdated={(updated) => {
                        localNoteRef.current = updated;
                        setLocalNote(updated);
                        router.flushAll();
                    }}
                    onRegisterFlush={(fn) => {
                        flushKeepModalRef.current = fn;
                    }}
                    onNoteCreated={() => {}}
                    onDeleteNote={() => {
                        router.visit(user ? '/app' : '/');
                    }}
                />
            )}

            {/* Lightbox Modal for Images */}
            {shouldRenderImage && lastPreviewImageRef.current &&
                (typeof document !== 'undefined'
                    ? createPortal(
                          <div
                              ref={imageOverlayRef}
                              data-aksara-overlay="true"
                              data-aksara-exiting={isExitingImage ? 'true' : undefined}
                              className={`fixed inset-0 bg-neutral-950/75 backdrop-blur-[2px] z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain ${
                                  isExitingImage ? 'aksara-backdrop-exit pointer-events-none' : 'aksara-backdrop-enter'
                              }`}
                              onClick={() => setPreviewImage(null)}
                          >
                              <div
                                  className={`relative w-full sm:w-auto max-w-4xl max-h-[90vh] bg-white rounded-t-2xl sm:rounded-2xl border-t-[1.5px] border-x-[1.5px] sm:border-[1.5px] border-neutral-900 border-b-0 sm:border-b-[1.5px] p-4 shadow-[0px_-4px_0px_0px_rgba(23,23,23,1)] sm:shadow-[5px_5px_0px_0px_rgba(23,23,23,1)] ${
                                      isExitingImage ? 'aksara-modal-exit' : 'aksara-modal-enter'
                                  }`}
                                  onClick={(e) => e.stopPropagation()}
                              >
                                  <div className="w-12 h-1.5 bg-neutral-300 rounded-full mx-auto mb-3 sm:hidden shrink-0" />
                                  <button
                                      type="button"
                                      onClick={() => setPreviewImage(null)}
                                      className="absolute top-3 right-3 sm:-top-3 sm:-right-3 p-1.5 rounded-xl bg-[#FF7E7E] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] text-neutral-900 cursor-pointer z-10"
                                      title="Tutup"
                                  >
                                      <X className="w-4 h-4" />
                                  </button>
                                  <img
                                      src={lastPreviewImageRef.current}
                                      alt="Preview"
                                      className="max-h-[75vh] w-auto object-contain mx-auto rounded-lg"
                                  />
                              </div>
                          </div>,
                          document.body
                      )
                    : null)}

            {/* Modal for PDF Preview */}
            {shouldRenderPdf && lastPreviewPdfRef.current &&
                (typeof document !== 'undefined'
                    ? createPortal(
                          <div
                              ref={pdfOverlayRef}
                              data-aksara-overlay="true"
                              data-aksara-exiting={isExitingPdf ? 'true' : undefined}
                              className={`fixed inset-0 bg-neutral-950/75 backdrop-blur-[2px] z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain ${
                                  isExitingPdf ? 'aksara-backdrop-exit pointer-events-none' : 'aksara-backdrop-enter'
                              }`}
                              onClick={() => setPreviewPdf(null)}
                          >
                              <div
                                  className={`relative w-full max-w-5xl h-[88vh] sm:h-[85vh] bg-white rounded-t-2xl sm:rounded-2xl border-t-[1.5px] border-x-[1.5px] sm:border-[1.5px] border-neutral-900 border-b-0 sm:border-b-[1.5px] p-4 shadow-[0px_-4px_0px_0px_rgba(23,23,23,1)] sm:shadow-[5px_5px_0px_0px_rgba(23,23,23,1)] flex flex-col overflow-hidden ${
                                      isExitingPdf ? 'aksara-modal-exit' : 'aksara-modal-enter'
                                  }`}
                                  onClick={(e) => e.stopPropagation()}
                              >
                                  <div className="w-12 h-1.5 bg-neutral-300 rounded-full mx-auto my-2.5 sm:hidden shrink-0" />
                                  <div className="flex items-center justify-between pb-3 mb-3 border-b-[1.5px] border-neutral-900/20">
                                      <span className="font-heading font-bold text-sm truncate">
                                          Dokumen PDF: {lastPreviewPdfRef.current.name}
                                      </span>
                                      <div className="flex items-center gap-2">
                                          <a
                                              href={lastPreviewPdfRef.current.id ? `/attachments/${lastPreviewPdfRef.current.id}/download` : lastPreviewPdfRef.current.url}
                                              download={lastPreviewPdfRef.current.name}
                                              className="px-2.5 py-1 rounded-lg bg-[#FFE066] border-[1.5px] border-neutral-900 text-xs font-bold shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)] hover:bg-[#ffe785]"
                                          >
                                              Unduh
                                          </a>
                                          <button
                                              type="button"
                                              onClick={() => setPreviewPdf(null)}
                                              className="p-1 rounded-lg bg-[#FF7E7E] border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)] text-neutral-900 cursor-pointer"
                                              title="Tutup"
                                          >
                                              <X className="w-4 h-4" />
                                          </button>
                                      </div>
                                  </div>
                                  <iframe
                                      src={lastPreviewPdfRef.current.url}
                                      className="w-full flex-1 rounded-xl border border-neutral-900/20"
                                      title="Pratinjau PDF"
                                  />
                              </div>
                          </div>,
                          document.body
                      )
                    : null)}
        </PublicLayout>
    );
}
