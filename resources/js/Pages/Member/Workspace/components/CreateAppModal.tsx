import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import NeoModal from '@/Components/UI/NeoModal';
import NeoButton from '@/Components/UI/NeoButton';
import { NeoInput, NeoSelect, NeoTextarea } from '@/Components/UI/NeoInput';
import { Check } from 'lucide-react';

const COLOR_THEMES = [
    { value: 'yellow', label: 'Butter Sun (Standar)', hex: '#FFEB99', bgClass: 'bg-[#FFEB99]', emoji: '🟡' },
    { value: 'purple', label: 'Soft Lavender', hex: '#E2D4FF', bgClass: 'bg-[#E2D4FF]', emoji: '🟣' },
    { value: 'mint', label: 'Sage Mint', hex: '#C5F0D5', bgClass: 'bg-[#C5F0D5]', emoji: '🟢' },
    { value: 'coral', label: 'Blush Coral', hex: '#FFD4D4', bgClass: 'bg-[#FFD4D4]', emoji: '🔴' },
    { value: 'sky', label: 'Powder Sky', hex: '#C4ECFC', bgClass: 'bg-[#C4ECFC]', emoji: '🔵' },
    { value: 'pink', label: 'Rose Milk', hex: '#FFD4E4', bgClass: 'bg-[#FFD4E4]', emoji: '🌸' },
    { value: 'orange', label: 'Warm Apricot', hex: '#FFE0BD', bgClass: 'bg-[#FFE0BD]', emoji: '🟠' },
];

interface CreateAppModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CreateAppModal({ isOpen, onClose }: CreateAppModalProps) {
    const [name, setName] = useState('');
    const [colorTheme, setColorTheme] = useState('yellow');
    const [description, setDescription] = useState('');
    const [topicLabel, setTopicLabel] = useState('Topik');
    const [isPublic, setIsPublic] = useState(false);
    const [isDuplicable, setIsDuplicable] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleCreateApp = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        setSubmitting(true);
        setError(null);

        router.post(
            '/app',
            {
                name: name.trim(),
                color_theme: colorTheme,
                description: description.trim() || null,
                topic_label: topicLabel.trim() || 'Topik',
                is_public: isPublic,
                is_duplicable: isDuplicable,
            },
            {
                onSuccess: () => {
                    setName('');
                    setDescription('');
                    setTopicLabel('Topik');
                    setIsPublic(false);
                    setIsDuplicable(false);
                    onClose();
                    setSubmitting(false);
                },
                onError: (err) => {
                    setError(Object.values(err)[0] as string);
                    setSubmitting(false);
                },
            }
        );
    };

    return (
        <NeoModal
            isOpen={isOpen}
            onClose={onClose}
            title="Tambah Aplikasi Catatan Baru"
        >
            <form onSubmit={handleCreateApp} className="space-y-4">
                {error && (
                    <div className="p-3 rounded-xl bg-[#FFEAEA] border-[1.5px] border-neutral-900 text-xs font-semibold text-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]">
                        {error}
                    </div>
                )}

                <NeoInput
                    label="Nama Ruang Kerja / Aplikasi"
                    placeholder="Contoh: Catatan Tugas Kuliah, Proyek Freelance..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                {/* Custom Topic Term */}
                <div>
                    <NeoInput
                        label="Istilah Pengelompokan / Topik"
                        placeholder="Contoh: Topik, Mata Kuliah, Kategori, Proyek..."
                        value={topicLabel}
                        onChange={(e) => setTopicLabel(e.target.value)}
                        maxLength={50}
                    />
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span className="text-[10px] font-bold text-neutral-500 uppercase">Pilihan Cepat:</span>
                        {['Topik', 'Mata Kuliah', 'Kategori', 'Proyek', 'Modul', 'Bab'].map((preset) => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() => setTopicLabel(preset)}
                                className={`text-[11px] font-heading font-bold px-2.5 py-0.5 rounded-full border border-neutral-900 shadow-[1px_1px_0px_0px_rgba(23,23,23,1)] cursor-pointer transition-all ${
                                    topicLabel === preset ? 'bg-[#FFE066]' : 'bg-white hover:bg-neutral-100'
                                }`}
                            >
                                {preset}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Visual Color Palette Swatches & Select */}
                <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 font-heading">
                        Warna Tema Identitas
                    </label>

                    {/* Interactive Color Swatch Chips */}
                    <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-white border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]">
                        {COLOR_THEMES.map((theme) => {
                            const isSelected = colorTheme === theme.value;
                            return (
                                <button
                                    key={theme.value}
                                    type="button"
                                    onClick={() => setColorTheme(theme.value)}
                                    title={theme.label}
                                    className={`
                                        w-8 h-8 rounded-lg border-[1.5px] border-neutral-900 transition-all flex items-center justify-center cursor-pointer
                                        ${theme.bgClass}
                                        ${isSelected ? 'scale-110 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] ring-2 ring-neutral-900' : 'hover:scale-105 opacity-85 hover:opacity-100'}
                                    `}
                                >
                                    {isSelected && <Check className="w-4 h-4 text-neutral-900 stroke-[3]" />}
                                </button>
                            );
                        })}
                    </div>

                    <NeoSelect
                        value={colorTheme}
                        onChange={(e) => setColorTheme(e.target.value)}
                        options={COLOR_THEMES.map((t) => ({
                            value: t.value,
                            label: `${t.emoji} ${t.label}`,
                        }))}
                    />

                    {/* Live Preview Card */}
                    <div className={`p-2.5 rounded-xl border-[1.5px] border-neutral-900 flex items-center justify-between shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] ${
                        COLOR_THEMES.find((t) => t.value === colorTheme)?.bgClass || 'bg-[#FFDC58]'
                    }`}>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-white px-2 py-0.5 rounded-full border border-neutral-900">
                                Pratinjau
                            </span>
                            <span className="text-xs font-bold truncate max-w-[200px]">
                                {name.trim() || 'Nama Ruang Kerja'}
                            </span>
                        </div>
                        <span className="text-[11px] font-semibold text-neutral-800">
                            {COLOR_THEMES.find((t) => t.value === colorTheme)?.label}
                        </span>
                    </div>
                </div>

                <NeoTextarea
                    label="Deskripsi Ruang Kerja (Opsional)"
                    placeholder="Catatan mengenai ruang kerja ini..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                />

                <div className="p-3 rounded-xl bg-white border-[1.5px] border-neutral-900/25 flex items-center gap-3">
                    <input
                        type="checkbox"
                        id="is_public_workspace"
                        checked={isPublic}
                        onChange={(e) => setIsPublic(e.target.checked)}
                        className="w-4 h-4 accent-neutral-900 cursor-pointer"
                    />
                    <label htmlFor="is_public_workspace" className="text-xs font-semibold text-neutral-800 cursor-pointer">
                        Jadikan Ruang Kerja ini Publik (dapat dibaca siapa saja via tautan link)
                    </label>
                </div>

                <div className="p-3 rounded-xl bg-white border-[1.5px] border-neutral-900/25 flex items-center gap-3">
                    <input
                        type="checkbox"
                        id="is_duplicable_workspace"
                        checked={isDuplicable}
                        onChange={(e) => setIsDuplicable(e.target.checked)}
                        className="w-4 h-4 accent-neutral-900 cursor-pointer"
                    />
                    <label htmlFor="is_duplicable_workspace" className="text-xs font-semibold text-neutral-800 cursor-pointer">
                        Izinkan Ruang Kerja ini diduplikat (kloning catatan & topik)
                    </label>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-neutral-900/15">
                    <NeoButton type="button" variant="white" onClick={onClose}>
                        Batal
                    </NeoButton>
                    <NeoButton type="submit" variant="yellow" disabled={submitting}>
                        {submitting ? 'Menyimpan...' : 'Buat Ruang Kerja'}
                    </NeoButton>
                </div>
            </form>
        </NeoModal>
    );
}
