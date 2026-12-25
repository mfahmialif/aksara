import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import { PageProps } from '@/types';

interface PublicLayoutProps {
    title?: string;
    children: React.ReactNode;
    showFooter?: boolean;
    hideMobileChrome?: boolean;
}

export default function PublicLayout({
    title,
    children,
    showFooter = true,
    hideMobileChrome = false,
}: PublicLayoutProps) {
    const { auth } = usePage<PageProps>().props;
    const url = usePage().url;
    const user = auth?.user;
    const cleanPath = url.split('?')[0].split('#')[0];
    const hasBottomNav = Boolean(user && cleanPath !== '' && cleanPath !== '/');

    return (
        <div className="min-h-screen bg-[#FAF8F4] flex flex-col font-sans text-neutral-900">
            {title && <Head title={title} />}
            <div className={hideMobileChrome ? 'hidden md:block' : ''}>
                <Navbar />
            </div>

            <main className={`flex-1 w-full flex flex-col aksara-page-enter ${hasBottomNav && !showFooter ? 'pb-24 md:pb-0' : ''}`}>
                {children}
            </main>

            {showFooter && (
                <footer className={`border-t-[1.5px] border-neutral-900 bg-white py-6 ${hideMobileChrome ? 'hidden md:block' : ''} ${hasBottomNav ? 'pb-24 md:pb-6' : ''}`}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-neutral-900 border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center p-1 overflow-hidden">
                                <img src="/logo.png" alt="Aksara" className="w-full h-full object-contain" />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="font-heading font-bold text-sm text-neutral-900 tracking-tight">Aksara</span>
                                <span className="text-xs font-mono font-medium text-neutral-500">aksara.barakode.id</span>
                            </div>
                        </div>
                        <p className="text-xs font-medium text-neutral-500 font-heading text-center sm:text-right">
                            Sistem Catatan Kolaboratif &bull; Soft Neo-Brutalism
                        </p>
                    </div>
                </footer>
            )}
        </div>
    );
}
