import React, { useState, useEffect } from 'react';
import NeoModal from '@/Components/UI/NeoModal';
import { NeoInput } from '@/Components/UI/NeoInput';
import NeoButton from '@/Components/UI/NeoButton';
import { NoteGroup } from '@/types';
import { Layers, Check, Trash2 } from 'lucide-react';

export const TOPIC_PRESET_COLORS = [
    { label: 'Butter Yellow', value: '#FFE785' },
    { label: 'Soft Lavender', value: '#DECFFF' },
    { label: 'Sage Mint', value: '#C5F0D5' },
    { label: 'Blush Coral', value: '#FFCECE' },
    { label: 'Powder Sky', value: '#C4ECFC' },
    { label: 'Rose Milk', value: '#FFD0E0' },
    { label: 'Warm Apricot', value: '#FFDDB8' },
    { label: 'Ice Blue', value: '#BAE6FD' },
    { label: 'Pistachio', value: '#D9F99D' },
    { label: 'Orchid Pink', value: '#F5D0FE' },
    { label: 'Cool Slate', value: '#E2E8F0' },
    { label: 'Warm Cream', value: '#FAF8F4' },
];

export const FOLDER_PRESET_COLORS = TOPIC_PRESET_COLORS;

interface FolderModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: 'create' | 'edit';
    initialGroup?: NoteGroup | null;
    topicLabel?: string;
    onSubmit: (name: string, color: string) => void;
    onDelete?: (groupId: string) => void;
}

export default function FolderModal({
    isOpen,
    onClose,
    mode,
    initialGroup,
    topicLabel = 'Topik',
    onSubmit,
    onDelete,
}: FolderModalProps) {
    const [name, setName] = useState('');
    const [color, setColor] = useState('#FFDC58');
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            if (mode === 'edit' && initialGroup) {
                setName(initialGroup.name || '');
                setColor(initialGroup.color || '#FFDC58');
            } else {
                setName('');
                setColor('#FFDC58');
            }
            setError('');
        }
    }, [isOpen, mode, initialGroup]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) {
            setError(`Nama ${topicLabel.toLowerCase()} wajib diisi.`);
            return;
        }
        onSubmit(trimmed, color || '#FFDC58');
        onClose();
    };

    const handleDelete = () => {
        if (!initialGroup || !onDelete) return;
        if (confirm(`Hapus ${topicLabel.toLowerCase()} "${initialGroup.name}"? Catatan di dalamnya akan ikut terhapus secara permanen.`)) {
            onDelete(initialGroup.id);
            onClose();
        }
    };

    return (
        <NeoModal
            isOpen={isOpen}
            onClose={onClose}
            title={mode === 'create' ? `Tambah ${topicLabel} Baru` : `Edit ${topicLabel}`}
            maxWidth="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                {/* 1. Topic Name Input */}
                <div>
                    <NeoInput
                        label={`Nama ${topicLabel}`}
                        placeholder="Contoh: Pekerjaan, Ide Proyek, Kuliah, Pribadi..."
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            if (error) setError('');
                        }}
                        error={error}
                        autoFocus
                        maxLength={80}
                        required
                    />
                </div>

                {/* 2. Color Preset Selection */}
                <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2 font-heading">
                        Pilihan Warna {topicLabel}
                    </label>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                        {TOPIC_PRESET_COLORS.map((preset) => {
                            const isSelected = color.toUpperCase() === preset.value.toUpperCase();
                            return (
                                <button
                                    key={preset.value}
                                    type="button"
                                    onClick={() => setColor(preset.value)}
                                    className={`h-9 rounded-lg border-[1.5px] border-neutral-900 flex items-center justify-center cursor-pointer transition-all ${
                                        isSelected
                                            ? 'shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] ring-2 ring-neutral-900 -translate-y-0.5'
                                            : 'hover:shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] hover:-translate-y-0.5'
                                    }`}
                                    style={{ backgroundColor: preset.value }}
                                    title={preset.label}
                                >
                                    {isSelected && (
                                        <Check className="w-4 h-4 text-neutral-900 drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 3. Custom Color Picker & Hex Code */}
                <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5 font-heading">
                        Atau Pilih Warna Kustom
                    </label>
                    <div className="flex items-center gap-2">
                        <div className="relative shrink-0">
                            <input
                                type="color"
                                value={color}
                                onChange={(e) => setColor(e.target.value)}
                                className="w-10 h-10 rounded-lg border-[1.5px] border-neutral-900 cursor-pointer shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] bg-white p-0.5"
                                title="Klik untuk membuka palet warna bebas"
                            />
                        </div>
                        <div className="flex-1">
                            <input
                                type="text"
                                value={color}
                                onChange={(e) => setColor(e.target.value)}
                                placeholder="#FFDC58"
                                maxLength={9}
                                className="w-full px-3 py-2 rounded-lg bg-white text-neutral-900 font-mono font-bold text-xs sm:text-sm border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] focus:outline-none focus:shadow-[3px_3px_0px_0px_rgba(23,23,23,1)]"
                            />
                        </div>
                    </div>
                </div>

                {/* 4. Live Badge Preview */}
                <div className="p-3 rounded-xl bg-white border-[1.5px] border-neutral-900/20 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-heading font-bold text-neutral-500 shrink-0">
                        Pratinjau Badge:
                    </span>
                    <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-heading font-bold text-neutral-900 border border-neutral-900 truncate max-w-[200px]"
                        style={{ backgroundColor: color || '#FFE066' }}
                    >
                        <Layers className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{name.trim() || `Nama ${topicLabel}`}</span>
                    </span>
                </div>

                {/* 5. Footer Action Buttons */}
                <div className="pt-2 flex items-center justify-between gap-2">
                    {mode === 'edit' && onDelete && initialGroup ? (
                        <button
                            type="button"
                            onClick={handleDelete}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white hover:bg-[#FFD0D0] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] active:translate-x-0.5 active:translate-y-0.5 font-heading font-bold text-xs text-neutral-900 transition-all cursor-pointer"
                            title={`Hapus ${topicLabel.toLowerCase()} ini`}
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Hapus</span>
                        </button>
                    ) : (
                        <div />
                    )}

                    <div className="flex items-center gap-2">
                        <NeoButton
                            type="button"
                            variant="white"
                            size="sm"
                            onClick={onClose}
                        >
                            Batal
                        </NeoButton>
                        <NeoButton
                            type="submit"
                            variant="yellow"
                            size="sm"
                        >
                            {mode === 'create' ? `Buat ${topicLabel}` : 'Simpan'}
                        </NeoButton>
                    </div>
                </div>
            </form>
        </NeoModal>
    );
}
