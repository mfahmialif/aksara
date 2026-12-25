import React, { useState, useEffect } from 'react';
import { Download, Smartphone, Share, PlusSquare, X } from 'lucide-react';
import NeoButton from './NeoButton';
import NeoModal from './NeoModal';
import { usePwaInstall } from '@/utils/pwa';

interface PwaInstallButtonProps {
    variant?: 'yellow' | 'white' | 'mint' | 'purple';
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    label?: string;
    compactOnMobile?: boolean;
}

export function PwaInstallButton({
    variant = 'mint',
    size = 'sm',
    className = '',
    label = 'Install App',
    compactOnMobile = false,
}: PwaInstallButtonProps) {
    const { canInstall, handleInstallClick, showIosGuide, setShowIosGuide } = usePwaInstall();

    if (!canInstall) return null;

    return (
        <>
            <NeoButton
                type="button"
                variant={variant}
                size={size}
                onClick={handleInstallClick}
                className={className}
                title="Install aplikasi Aksara ke perangkat Anda"
            >
                <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className={compactOnMobile ? 'hidden sm:inline' : ''}>{label}</span>
            </NeoButton>

            <PwaIosGuideModal isOpen={showIosGuide} onClose={() => setShowIosGuide(false)} />
        </>
    );
}

export function PwaIosGuideModal({
    isOpen,
    onClose,
}: {
    isOpen: boolean;
    onClose: () => void;
}) {
    return (
        <NeoModal
            isOpen={isOpen}
            onClose={onClose}
            title="Install Aksara di iPhone / iPad"
            maxWidth="sm"
        >
            <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#FFF3BF] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-900 flex items-center justify-center p-1.5 shrink-0">
                        <img src="/pwa-192.png" alt="Aksara" className="w-full h-full object-contain" />
                    </div>
                    <div>
                        <p className="font-heading font-bold text-sm text-neutral-900">Aksara Notes</p>
                        <p className="text-xs text-neutral-700 font-medium">Buka instan seperti aplikasi native</p>
                    </div>
                </div>

                <ol className="space-y-2.5 text-xs sm:text-sm font-medium text-neutral-800">
                    <li className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border-[1.5px] border-neutral-900/20">
                        <span className="w-5 h-5 rounded-full bg-[#FFE066] border border-neutral-900 font-heading font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            1
                        </span>
                        <span>
                            Ketuk tombol <strong className="inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 inline" /> Bagikan</strong> di bilah bawah/atas browser Safari.
                        </span>
                    </li>
                    <li className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border-[1.5px] border-neutral-900/20">
                        <span className="w-5 h-5 rounded-full bg-[#BDEFD0] border border-neutral-900 font-heading font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            2
                        </span>
                        <span>
                            Gulir lalu pilih <strong className="inline-flex items-center gap-1"><PlusSquare className="w-3.5 h-3.5 inline" /> Tambahkan ke Layar Utama</strong>, lalu ketuk <strong>Tambah</strong>.
                        </span>
                    </li>
                </ol>

                <NeoButton type="button" variant="yellow" className="w-full justify-center" onClick={onClose}>
                    Mengerti
                </NeoButton>
            </div>
        </NeoModal>
    );
}

export function PwaFloatingInstallCard() {
    const { canInstall, isStandalone, handleInstallClick, showIosGuide, setShowIosGuide } = usePwaInstall();
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        try {
            if (sessionStorage.getItem('aksara_pwa_banner_dismissed') === '1') {
                setDismissed(true);
            }
        } catch {
            // ignore
        }
    }, []);

    if (isStandalone || !canInstall || dismissed) return null;

    const handleDismiss = () => {
        setDismissed(true);
        try {
            sessionStorage.setItem('aksara_pwa_banner_dismissed', '1');
        } catch {
            // ignore
        }
    };

    return (
        <>
            <div className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-[#E8F8EE] border-[1.5px] border-neutral-900 shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] flex items-center justify-between gap-3 aksara-panel-enter">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-neutral-900 border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center p-1.5 shrink-0">
                        <Smartphone className="w-5 h-5 text-[#FFE066]" />
                    </div>
                    <div className="min-w-0">
                        <p className="font-heading font-bold text-xs sm:text-sm text-neutral-900 leading-tight">
                            Install Aplikasi Aksara
                        </p>
                        <p className="text-[11px] sm:text-xs text-neutral-700 font-medium truncate mt-0.5">
                            Akses lebih cepat langsung dari layar utama HP/laptop &amp; login tetap tersimpan.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    <NeoButton type="button" variant="yellow" size="sm" onClick={handleInstallClick}>
                        <Download className="w-3.5 h-3.5" />
                        <span>Install</span>
                    </NeoButton>
                    <button
                        type="button"
                        onClick={handleDismiss}
                        className="p-1.5 rounded-lg bg-white hover:bg-neutral-100 border border-neutral-900/30 text-neutral-600 cursor-pointer"
                        title="Tutup banner"
                        aria-label="Tutup"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            <PwaIosGuideModal isOpen={showIosGuide} onClose={() => setShowIosGuide(false)} />
        </>
    );
}
