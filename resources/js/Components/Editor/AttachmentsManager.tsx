import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { NoteAttachment, SystemSettings } from '@/types';
import { router } from '@inertiajs/react';
import {
    FileUp, FileText, Image as ImageIcon, Download, Trash2,
    Eye, X, AlertTriangle, FileArchive, Film, File, CheckSquare
} from 'lucide-react';
import NeoButton from '../UI/NeoButton';
import { useModalPresence, useOverlayEscape } from '@/utils/useModalPresence';

interface AttachmentsManagerProps {
    noteId: string;
    attachments: NoteAttachment[];
    settings?: SystemSettings | null;
    editable?: boolean;
    canEdit?: boolean;
    canUpload?: boolean;
    canDelete?: boolean;
    allowPublicUpload?: boolean;
    canTogglePublicUpload?: boolean;
    isNotePubliclyShared?: boolean;
    onTogglePublicUpload?: (nextValue: boolean) => Promise<void> | void;
    onAttachmentsUpdated?: (attachments: NoteAttachment[]) => void;
}

function getCsrfToken(): string {
    return (
        document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ||
        document.cookie
            .split('; ')
            .find((row) => row.startsWith('XSRF-TOKEN='))
            ?.split('=')[1] ||
        ''
    );
}

export default function AttachmentsManager({
    noteId,
    attachments = [],
    settings,
    editable = true,
    canEdit,
    canUpload,
    canDelete,
    allowPublicUpload = false,
    canTogglePublicUpload = false,
    isNotePubliclyShared = false,
    onTogglePublicUpload,
    onAttachmentsUpdated,
}: AttachmentsManagerProps) {
    const isEditable = canEdit !== undefined ? canEdit : editable;
    const canUploadFiles = canUpload !== undefined ? canUpload : isEditable;
    const canDeleteFiles = canDelete !== undefined ? canDelete : isEditable;
    const inputId = `attachment-file-input-${noteId}`;

    const activeSettings: SystemSettings = {
        max_file_size_mb: settings?.max_file_size_mb || 10,
        max_files_per_upload: settings?.max_files_per_upload || 5,
        allowed_extensions: settings?.allowed_extensions || 'jpg,jpeg,png,webp,gif,pdf,doc,docx,xls,xlsx,zip,txt',
        blocked_extensions: settings?.blocked_extensions || 'exe,bat,sh,php,js,vbs',
    };

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [togglingTaskUpload, setTogglingTaskUpload] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);

    // Lightbox & PDF preview modals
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

    const uploadFiles = async (files: File[]) => {
        setValidationError(null);
        if (files.length === 0 || !canUploadFiles) return;

        // 1. Dynamic Check: Max files per upload
        if (files.length > activeSettings.max_files_per_upload) {
            setValidationError(`Maksimal hanya dapat mengunggah ${activeSettings.max_files_per_upload} file dalam sekali upload.`);
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }

        const maxBytes = activeSettings.max_file_size_mb * 1024 * 1024;
        const allowed = activeSettings.allowed_extensions
            ? activeSettings.allowed_extensions.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)
            : [];
        const blocked = activeSettings.blocked_extensions
            ? activeSettings.blocked_extensions.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)
            : [];

        // 2. Dynamic check each file for size, blocked ext, and allowed ext
        for (const file of files) {
            const ext = file.name.split('.').pop()?.toLowerCase() || '';

            // Check blocked
            if (blocked.includes(ext)) {
                setValidationError(`File "${file.name}" ditolak. Ekstensi .${ext} diblokir oleh Admin.`);
                if (fileInputRef.current) fileInputRef.current.value = '';
                return;
            }

            // Check allowed
            if (allowed.length > 0 && !allowed.includes(ext)) {
                setValidationError(`File "${file.name}" ditolak. Hanya ekstensi berikut yang diizinkan: ${activeSettings.allowed_extensions}`);
                if (fileInputRef.current) fileInputRef.current.value = '';
                return;
            }

            // Check size
            if (file.size > maxBytes) {
                setValidationError(`Ukuran file "${file.name}" (${(file.size / (1024 * 1024)).toFixed(2)} MB) melebihi batas maksimal ${activeSettings.max_file_size_mb} MB.`);
                if (fileInputRef.current) fileInputRef.current.value = '';
                return;
            }
        }

        const formData = new FormData();
        files.forEach((f) => formData.append('files[]', f));

        setUploading(true);

        try {
            const csrfToken = getCsrfToken();
            const res = await fetch(`/notes/${noteId}/attachments`, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: formData,
            });

            if (res.ok) {
                const data = await res.json();
                if (data.attachments && onAttachmentsUpdated) {
                    onAttachmentsUpdated(data.attachments);
                } else {
                    router.reload({ only: ['groups'] });
                }
            } else {
                const errData = await res.json().catch(() => ({}));
                setValidationError(errData.message || 'Gagal mengunggah berkas.');
            }
        } catch {
            // Fallback via Inertia router
            router.post(`/notes/${noteId}/attachments`, formData, {
                preserveScroll: true,
                onError: (err) => {
                    setValidationError(Object.values(err)[0] as string);
                },
            });
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        uploadFiles(files);
    };

    const handleDelete = async (attachmentId: string) => {
        if (!confirm('Hapus lampiran ini?')) return;
        try {
            const csrfToken = getCsrfToken();
            const res = await fetch(`/notes/${noteId}/attachments/${attachmentId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (res.ok) {
                const data = await res.json();
                if (data.attachments && onAttachmentsUpdated) {
                    onAttachmentsUpdated(data.attachments);
                } else if (onAttachmentsUpdated) {
                    onAttachmentsUpdated(attachments.filter((a) => a.id !== attachmentId));
                } else {
                    router.reload({ only: ['groups'] });
                }
            } else {
                router.delete(`/notes/${noteId}/attachments/${attachmentId}`);
            }
        } catch {
            router.delete(`/notes/${noteId}/attachments/${attachmentId}`);
        }
    };

    const getFileIcon = (att: NoteAttachment) => {
        if (att.is_image) return <ImageIcon className="w-5 h-5 text-purple-600" />;
        if (att.is_pdf) return <FileText className="w-5 h-5 text-rose-600" />;
        if (att.file_name.endsWith('.zip') || att.file_name.endsWith('.rar')) {
            return <FileArchive className="w-5 h-5 text-amber-600" />;
        }
        if (att.mime_type.startsWith('video/')) return <Film className="w-5 h-5 text-sky-600" />;
        return <File className="w-5 h-5 text-neutral-600" />;
    };

    return (
        <div
            className="border-[1.5px] border-neutral-900 rounded-xl bg-white p-4 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)]"
        >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-neutral-200">
                <div>
                    <h4 className="font-heading font-bold text-sm tracking-tight flex items-center gap-2 text-neutral-900">
                        <FileUp className="w-4 h-4 text-neutral-900" />
                        Lampiran File ({attachments.length})
                    </h4>
                    <p className="text-[11px] text-neutral-500 font-medium">
                        Maks. {activeSettings.max_file_size_mb} MB/file &bull; Hingga {activeSettings.max_files_per_upload} file sekaligus
                    </p>
                </div>

                {canUploadFiles && (
                    <div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            onChange={handleFileChange}
                            className="hidden"
                            id={inputId}
                        />
                        <label htmlFor={inputId}>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#BDEEF9] hover:bg-[#a6e7f6] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-heading font-bold text-xs cursor-pointer hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-neutral-900">
                                <FileUp className="w-3.5 h-3.5" />
                                {uploading ? 'Mengunggah...' : 'Upload File'}
                            </span>
                        </label>
                    </div>
                )}
            </div>

            {/* Task Submission Mode Toggle (Owner & Collaborators only) */}
            {canTogglePublicUpload && onTogglePublicUpload && (
                <div
                    className={`mb-3 p-3 rounded-xl border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors ${
                        allowPublicUpload ? 'bg-[#ECFCCB]' : 'bg-[#FAF8F4]'
                    }`}
                >
                    <label className="inline-flex items-start sm:items-center gap-2.5 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={Boolean(allowPublicUpload)}
                            disabled={togglingTaskUpload}
                            onChange={async (e) => {
                                const nextVal = e.target.checked;
                                setTogglingTaskUpload(true);
                                try {
                                    await onTogglePublicUpload(nextVal);
                                } finally {
                                    setTogglingTaskUpload(false);
                                }
                            }}
                            className="w-4 h-4 mt-0.5 sm:mt-0 accent-neutral-900 cursor-pointer shrink-0"
                        />
                        <div>
                            <span className="text-xs font-heading font-bold text-neutral-900 flex items-center gap-1.5">
                                <CheckSquare className="w-3.5 h-3.5 text-neutral-900 shrink-0" />
                                Tugas (Publik Bisa Upload Berkas)
                                {togglingTaskUpload && (
                                    <span className="text-[10px] font-medium text-neutral-600">
                                        Menyimpan...
                                    </span>
                                )}
                            </span>
                            <p className="text-[11px] font-medium text-neutral-700 mt-0.5">
                                {allowPublicUpload
                                    ? isNotePubliclyShared
                                        ? 'Aktif: Siapa pun di tautan publik dapat mengunggah file tugas tanpa bisa mengubah isi catatan.'
                                        : 'Aktif: Bagikan catatan/topik/ruang kerja sebagai Publik (Hanya Baca) agar peserta dapat mengunggah tugas.'
                                    : 'Centang jika catatan ini dipakai untuk menampung tugas agar peserta dapat upload file lewat tautan publik.'}
                            </p>
                        </div>
                    </label>
                </div>
            )}

            {/* Informative banner for public visitors in task upload mode */}
            {!canTogglePublicUpload && !canDeleteFiles && canUploadFiles && (
                <div className="mb-3 p-2.5 rounded-xl bg-[#ECFCCB] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center gap-2 text-xs font-semibold text-neutral-900">
                    <CheckSquare className="w-4 h-4 shrink-0" />
                    <span>
                        Mode Pengumpulan Tugas: Anda dapat mengunggah berkas ke catatan ini (isi catatan &amp; berkas lain tetap terlindungi).
                    </span>
                </div>
            )}

            {/* Interactive Drag & Drop Area */}
            {canUploadFiles && (
                <div
                    onDragEnter={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDragOver(true);
                    }}
                    onDragLeave={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDragOver(false);
                    }}
                    onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                    }}
                    onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDragOver(false);
                        const files = Array.from(e.dataTransfer.files || []);
                        if (files.length > 0) {
                            uploadFiles(files);
                        }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`rounded-xl border-2 border-dashed p-4 sm:p-5 mb-3 text-center cursor-pointer transition-all select-none ${
                        isDragOver
                            ? 'border-neutral-900 bg-[#FFF3BF] shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] scale-[1.01]'
                            : 'border-neutral-300 bg-[#FAF8F4] hover:bg-white hover:border-neutral-900'
                    }`}
                >
                    <div className="w-10 h-10 rounded-xl bg-[#BDEEF9] border-[1.5px] border-neutral-900 flex items-center justify-center mx-auto mb-2 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]">
                        <FileUp className="w-5 h-5 text-neutral-900" />
                    </div>
                    <p className="text-xs sm:text-sm font-heading font-bold text-neutral-900">
                        Tarik &amp; Lepas File ke Sini atau <span className="underline decoration-2">Pilih Berkas</span>
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-neutral-500 font-medium mt-1">
                        Bisa drag &amp; drop dari folder, atau paste (Ctrl+V) langsung screenshot gambar
                    </p>
                    {uploading && (
                        <div className="pt-2 flex items-center justify-center gap-2 text-xs font-bold text-neutral-900">
                            <span className="w-3.5 h-3.5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin" />
                            <span>Sedang mengunggah berkas...</span>
                        </div>
                    )}
                </div>
            )}

            {/* Validation Error Banner */}
            {validationError && (
                <div className="mb-3 p-2.5 rounded-xl bg-[#FFEAEA] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-start gap-2 text-xs font-semibold text-neutral-900">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span className="flex-1">{validationError}</span>
                    <button type="button" onClick={() => setValidationError(null)} className="cursor-pointer">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Attachments List / Grid */}
            {attachments.length === 0 ? (
                <p className="text-xs text-neutral-500 italic py-2">Belum ada file lampiran.</p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {attachments.map((att) => (
                        <div
                            key={att.id}
                            className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF8F4] border-[1.5px] border-neutral-900/25 hover:border-neutral-900 transition-colors group"
                        >
                            <div className="flex items-center gap-2.5 overflow-hidden">
                                {att.is_image ? (
                                    <button
                                        type="button"
                                        onClick={() => setPreviewImage(att.preview_url || att.url || `/attachments/${att.id}/preview`)}
                                        className="w-10 h-10 rounded-lg border border-neutral-900/30 shrink-0 overflow-hidden bg-neutral-100 cursor-pointer hover:opacity-80"
                                        title="Klik untuk pratinjau"
                                    >
                                        <img
                                            src={att.preview_url || att.url || `/attachments/${att.id}/preview`}
                                            alt={att.file_name}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ) : (
                                    <div className="w-10 h-10 rounded-lg border border-neutral-900/20 shrink-0 flex items-center justify-center bg-white">
                                        {getFileIcon(att)}
                                    </div>
                                )}

                                <div className="min-w-0 overflow-hidden">
                                    <p className="text-xs font-bold text-neutral-900 truncate" title={att.file_name}>
                                        {att.file_name}
                                    </p>
                                    <p className="text-[10px] text-neutral-500 font-semibold uppercase">{att.formatted_size}</p>
                                    {att.uploader?.name && (
                                        <p className="text-[10px] text-neutral-500 font-medium truncate mt-0.5" title={`Dikirim oleh ${att.uploader.name}`}>
                                            Dikirim oleh <span className="font-semibold text-neutral-700">{att.uploader.name}</span>
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0 ml-2">
                                {att.is_image && (
                                    <button
                                        type="button"
                                        onClick={() => setPreviewImage(att.preview_url || att.url || `/attachments/${att.id}/preview`)}
                                        className="p-1.5 rounded-lg border border-neutral-900/25 bg-white hover:bg-[#D7CCFA] transition-colors cursor-pointer"
                                        title="Pratinjau Gambar"
                                    >
                                        <Eye className="w-3.5 h-3.5" />
                                    </button>
                                )}

                                {att.is_pdf && (
                                    <button
                                        type="button"
                                        onClick={() => setPreviewPdf({
                                            id: att.id,
                                            url: att.preview_url || att.url || `/attachments/${att.id}/preview`,
                                            name: att.file_name,
                                        })}
                                        className="p-1.5 rounded-lg border border-neutral-900/25 bg-white hover:bg-[#FFE066] transition-colors cursor-pointer"
                                        title="Pratinjau PDF"
                                    >
                                        <Eye className="w-3.5 h-3.5" />
                                    </button>
                                )}

                                <a
                                    href={att.download_url || `/attachments/${att.id}/download`}
                                    download={att.file_name}
                                    className="p-1.5 rounded-lg border border-neutral-900/25 bg-white hover:bg-[#BDEFD0] transition-colors cursor-pointer"
                                    title="Unduh File"
                                >
                                    <Download className="w-3.5 h-3.5 text-neutral-900" />
                                </a>

                                {canDeleteFiles && (
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(att.id)}
                                        className="p-1.5 rounded-lg border border-neutral-900/25 bg-white hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                                        title="Hapus File"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Lightbox Modal for Images */}
            {shouldRenderImage && lastPreviewImageRef.current &&
                (typeof document !== 'undefined'
                    ? createPortal(
                          <div
                              ref={imageOverlayRef}
                              data-aksara-overlay="true"
                              data-aksara-exiting={isExitingImage ? 'true' : undefined}
                              className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-neutral-950/75 backdrop-blur-[2px] overscroll-contain ${
                                  isExitingImage ? 'aksara-backdrop-exit pointer-events-none' : 'aksara-backdrop-enter'
                              }`}
                              onClick={() => setPreviewImage(null)}
                          >
                              <div
                                  className={`relative w-full sm:w-auto max-w-4xl max-h-[90vh] p-4 bg-white rounded-t-2xl sm:rounded-2xl border-t-[1.5px] border-x-[1.5px] sm:border-[1.5px] border-neutral-900 border-b-0 sm:border-b-[1.5px] shadow-[0px_-4px_0px_0px_rgba(23,23,23,1)] sm:shadow-[5px_5px_0px_0px_rgba(23,23,23,1)] ${
                                      isExitingImage ? 'aksara-modal-exit' : 'aksara-modal-enter'
                                  }`}
                                  onClick={(e) => e.stopPropagation()}
                              >
                                  <div className="w-12 h-1.5 bg-neutral-300 rounded-full mx-auto mb-3 sm:hidden shrink-0" />
                                  <button
                                      type="button"
                                      onClick={() => setPreviewImage(null)}
                                      className="absolute top-3 right-3 sm:-top-3 sm:-right-3 p-1.5 rounded-xl bg-[#FF7E7E] border-[1.5px] border-neutral-900 text-neutral-900 font-bold shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] z-10 cursor-pointer"
                                      title="Tutup"
                                  >
                                      <X className="w-4 h-4" />
                                  </button>
                                  <img src={lastPreviewImageRef.current} alt="Pratinjau" className="max-w-full max-h-[75vh] object-contain mx-auto rounded-lg" />
                              </div>
                          </div>,
                          document.body
                      )
                    : null)}

            {/* Embedded PDF Viewer Modal */}
            {shouldRenderPdf && lastPreviewPdfRef.current &&
                (typeof document !== 'undefined'
                    ? createPortal(
                          <div
                              ref={pdfOverlayRef}
                              data-aksara-overlay="true"
                              data-aksara-exiting={isExitingPdf ? 'true' : undefined}
                              className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-neutral-950/75 backdrop-blur-[2px] overscroll-contain ${
                                  isExitingPdf ? 'aksara-backdrop-exit pointer-events-none' : 'aksara-backdrop-enter'
                              }`}
                              onClick={() => setPreviewPdf(null)}
                          >
                              <div
                                  className={`relative w-full max-w-4xl h-[88vh] sm:h-[85vh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border-t-[1.5px] border-x-[1.5px] sm:border-[1.5px] border-neutral-900 border-b-0 sm:border-b-[1.5px] shadow-[0px_-4px_0px_0px_rgba(23,23,23,1)] sm:shadow-[5px_5px_0px_0px_rgba(23,23,23,1)] overflow-hidden ${
                                      isExitingPdf ? 'aksara-modal-exit' : 'aksara-modal-enter'
                                  }`}
                                  onClick={(e) => e.stopPropagation()}
                              >
                                  <div className="w-12 h-1.5 bg-neutral-300 rounded-full mx-auto my-2.5 sm:hidden shrink-0" />
                                  <div className="flex items-center justify-between p-3 border-b-[1.5px] border-neutral-900 bg-[#FFF3BF]">
                                      <span className="font-heading font-bold text-sm truncate">{lastPreviewPdfRef.current.name}</span>
                                      <div className="flex items-center gap-2">
                                          <a
                                              href={lastPreviewPdfRef.current.id ? `/attachments/${lastPreviewPdfRef.current.id}/download` : lastPreviewPdfRef.current.url}
                                              download={lastPreviewPdfRef.current.name}
                                              className="px-2.5 py-1 rounded-lg bg-white border border-neutral-900 text-xs font-bold shadow-[1px_1px_0px_0px_rgba(23,23,23,1)] hover:bg-neutral-50"
                                          >
                                              Unduh
                                          </a>
                                          <button
                                              type="button"
                                              onClick={() => setPreviewPdf(null)}
                                              className="p-1 rounded-lg bg-[#FF7E7E] border border-neutral-900 shadow-[1px_1px_0px_0px_rgba(23,23,23,1)] cursor-pointer"
                                              title="Tutup"
                                          >
                                              <X className="w-4 h-4 text-neutral-900" />
                                          </button>
                                      </div>
                                  </div>
                                  <iframe src={lastPreviewPdfRef.current.url} className="w-full flex-1 border-none" title="PDF Viewer" />
                              </div>
                          </div>,
                          document.body
                      )
                    : null)}
        </div>
    );
}
