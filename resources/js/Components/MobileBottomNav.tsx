import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, usePage, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import NeoButton from './UI/NeoButton';
import DebouncedPrefetchLink from './DebouncedPrefetchLink';
import {
    FolderKanban, Bell, Sliders, User, LogOut,
    ExternalLink, X, ArrowRight, Sparkles, Download
} from 'lucide-react';
import { useModalPresence, useOverlayEscape } from '@/utils/useModalPresence';
import { usePwaInstall } from '@/utils/pwa';
import { handlePwaTabNavigation } from '@/utils/pwaNavigation';
import { PwaIosGuideModal } from './UI/PwaInstallPrompt';

export default function MobileBottomNav() {
    const { auth, notifications_summary } = usePage<PageProps>().props;
    const url = usePage().url;
    const user = auth?.user;
    const [accountSheetOpen, setAccountSheetOpen] = useState(false);
    const { canInstall, handleInstallClick, showIosGuide, setShowIosGuide } = usePwaInstall();
    const sheetOverlayRef = useRef<HTMLDivElement>(null);
    const { shouldRender: shouldRenderSheet, isExiting: isExitingSheet } = useModalPresence(accountSheetOpen, {
        exitDurationMs: 195,
        lockScroll: true,
    });
    useOverlayEscape(shouldRenderSheet, sheetOverlayRef, () => setAccountSheetOpen(false), !isExitingSheet && accountSheetOpen);

    const cleanPath = url.split('?')[0].split('#')[0];

    // Only display for logged-in members, NOT on the landing page
    if (!user || cleanPath === '/' || cleanPath === '') {
        return null;
    }

    const isWorkspaceActive = url === '/app' || (url.startsWith('/app') && !url.includes('settings'));
    const isNotificationsActive = url.startsWith('/notifications');
    const isPreferencesActive = url.startsWith('/settings');

    const unreadCount = notifications_summary?.unread_count ?? 0;

    return (
        <>
            {/* Bottom Nav Bar */}
            <nav
                aria-label="Navigasi Bawah Mobile"
                className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-xs border-t-[1.5px] border-neutral-900 shadow-[0px_-2px_0px_0px_rgba(23,23,23,0.08)] select-none pb-[env(safe-area-inset-bottom,0px)]"
            >
                <div className="flex items-stretch justify-around h-16 px-1.5 py-1.5 gap-1">
                    {/* 1. Ruang Kerja */}
                    <DebouncedPrefetchLink
                        href="/app"
                        onClick={(e) => handlePwaTabNavigation(e, '/app')}
                        className={`flex-1 flex flex-col items-center justify-center rounded-xl py-1 px-1 transition-all relative ${
                            isWorkspaceActive
                                ? 'bg-[#FFE066] text-neutral-900 font-bold border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                                : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/50 font-semibold'
                        }`}
                    >
                        <FolderKanban className={`w-5 h-5 ${isWorkspaceActive ? 'stroke-[2.25px]' : 'stroke-[1.75px]'} transition-transform`} />
                        <span className="text-[10px] font-heading mt-0.5 tracking-tight leading-none">
                            Ruang Kerja
                        </span>
                    </DebouncedPrefetchLink>

                    {/* 2. Notifikasi */}
                    <DebouncedPrefetchLink
                        href="/notifications"
                        onClick={(e) => handlePwaTabNavigation(e, '/notifications')}
                        className={`flex-1 flex flex-col items-center justify-center rounded-xl py-1 px-1 transition-all relative ${
                            isNotificationsActive
                                ? 'bg-[#D7CCFA] text-neutral-900 font-bold border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                                : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/50 font-semibold'
                        }`}
                    >
                        <div className="relative">
                            <Bell className={`w-5 h-5 ${isNotificationsActive ? 'stroke-[2.25px]' : 'stroke-[1.75px]'} transition-transform`} />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1.5 -right-3 rounded-full bg-[#FF7E7E] text-neutral-900 border border-neutral-900 text-[9px] font-bold px-1 min-w-4 h-4 flex items-center justify-center shadow-[1px_1px_0px_0px_rgba(23,23,23,1)]">
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </span>
                            )}
                        </div>
                        <span className="text-[10px] font-heading mt-0.5 tracking-tight leading-none">
                            Notifikasi
                        </span>
                    </DebouncedPrefetchLink>

                    {/* 3. Preferensi */}
                    <DebouncedPrefetchLink
                        href="/settings/preferences"
                        onClick={(e) => handlePwaTabNavigation(e, '/settings/preferences')}
                        className={`flex-1 flex flex-col items-center justify-center rounded-xl py-1 px-1 transition-all relative ${
                            isPreferencesActive
                                ? 'bg-[#BDEFD0] text-neutral-900 font-bold border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                                : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/50 font-semibold'
                        }`}
                    >
                        <Sliders className={`w-5 h-5 ${isPreferencesActive ? 'stroke-[2.25px]' : 'stroke-[1.75px]'} transition-transform`} />
                        <span className="text-[10px] font-heading mt-0.5 tracking-tight leading-none">
                            Preferensi
                        </span>
                    </DebouncedPrefetchLink>

                    {/* 4. Akun (Menu Drawer) */}
                    <button
                        type="button"
                        onClick={() => setAccountSheetOpen(true)}
                        className={`flex-1 flex flex-col items-center justify-center rounded-xl py-1 px-1 transition-all relative cursor-pointer ${
                            accountSheetOpen
                                ? 'bg-[#FFD0D0] text-neutral-900 font-bold border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                                : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/50 font-semibold'
                        }`}
                    >
                        <User className={`w-5 h-5 ${accountSheetOpen ? 'stroke-[2.25px]' : 'stroke-[1.75px]'} transition-transform`} />
                        <span className="text-[10px] font-heading mt-0.5 tracking-tight leading-none">
                            Akun
                        </span>
                    </button>
                </div>
            </nav>

            {/* Account Mobile Drawer / Sheet */}
            {shouldRenderSheet &&
                (typeof document !== 'undefined'
                    ? createPortal(
                          <div
                              ref={sheetOverlayRef}
                              data-aksara-overlay="true"
                              data-aksara-exiting={isExitingSheet ? 'true' : undefined}
                              className={`fixed inset-0 z-50 ${isExitingSheet ? 'pointer-events-none' : ''}`}
                          >
                              <div
                                  className={`fixed inset-0 bg-neutral-950/50 backdrop-blur-[2px] ${
                                      isExitingSheet ? 'aksara-backdrop-exit' : 'aksara-backdrop-enter'
                                  }`}
                                  onClick={() => setAccountSheetOpen(false)}
                              />
                              <div
                                  className={`fixed bottom-0 left-0 right-0 z-10 bg-[#FAF8F4] rounded-t-2xl border-t-[1.5px] border-x-[1.5px] border-neutral-900 shadow-[0_-4px_0px_0px_rgba(23,23,23,1)] p-5 pb-8 overscroll-contain ${
                                      isExitingSheet ? 'aksara-sheet-exit' : 'aksara-sheet-enter'
                                  }`}
                              >
                        {/* Drag indicator pill */}
                        <div className="w-12 h-1.5 bg-neutral-300 rounded-full mx-auto mb-4" />

                        {/* User Header */}
                        <div className="flex items-start justify-between pb-4 mb-4 border-b border-neutral-900/15">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-[#FFE066] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center font-heading font-bold text-xl text-neutral-900">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="font-heading font-bold text-base text-neutral-900 leading-tight">
                                        {user.name}
                                    </h3>
                                    <p className="text-xs font-mono font-medium text-neutral-500 truncate max-w-[200px]">
                                        {user.email}
                                    </p>
                                    <span className="inline-block mt-1 rounded-full bg-[#BDEFD0] px-2 py-0.5 border border-neutral-900 text-[10px] font-bold">
                                        Akun Member
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setAccountSheetOpen(false)}
                                className="p-1.5 rounded-lg bg-white hover:bg-neutral-100 border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)] cursor-pointer"
                                aria-label="Tutup"
                            >
                                <X className="w-4 h-4 text-neutral-900" />
                            </button>
                        </div>

                        {/* Shortcut Navigation */}
                        <div className="space-y-2 mb-5">
                            {canInstall && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAccountSheetOpen(false);
                                        handleInstallClick();
                                    }}
                                    className="w-full flex items-center justify-between p-3 rounded-xl bg-[#FFE066] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-heading font-bold text-xs text-neutral-900 hover:bg-[#ffe785] transition-all cursor-pointer"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <Download className="w-4 h-4 text-neutral-900" />
                                        <span>Install Aplikasi</span>
                                    </div>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            )}

                            <DebouncedPrefetchLink
                                href="/?stay=1"
                                onClick={() => setAccountSheetOpen(false)}
                                className="w-full flex items-center justify-between p-3 rounded-xl bg-white border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-heading font-semibold text-xs hover:bg-[#FFE066]/40 transition-all"
                            >
                                <div className="flex items-center gap-2.5">
                                    <ExternalLink className="w-4 h-4 text-neutral-900" />
                                    <span>Halaman Depan (Landing Page)</span>
                                </div>
                                <ArrowRight className="w-4 h-4" />
                            </DebouncedPrefetchLink>

                            <DebouncedPrefetchLink
                                href="/settings/preferences"
                                onClick={(e) => {
                                    if (!handlePwaTabNavigation(e, '/settings/preferences', () => setAccountSheetOpen(false))) {
                                        setAccountSheetOpen(false);
                                    }
                                }}
                                className="w-full flex items-center justify-between p-3 rounded-xl bg-white border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-heading font-semibold text-xs hover:bg-[#D7CCFA]/50 transition-all"
                            >
                                <div className="flex items-center gap-2.5">
                                    <Sliders className="w-4 h-4 text-neutral-900" />
                                    <span>Pengaturan Preferensi Pengingat</span>
                                </div>
                                <ArrowRight className="w-4 h-4" />
                            </DebouncedPrefetchLink>

                            <DebouncedPrefetchLink
                                href="/notifications"
                                onClick={(e) => {
                                    if (!handlePwaTabNavigation(e, '/notifications', () => setAccountSheetOpen(false))) {
                                        setAccountSheetOpen(false);
                                    }
                                }}
                                className="w-full flex items-center justify-between p-3 rounded-xl bg-white border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] font-heading font-semibold text-xs hover:bg-[#BDEFD0]/50 transition-all"
                            >
                                <div className="flex items-center gap-2.5">
                                    <Bell className="w-4 h-4 text-neutral-900" />
                                    <span>Pusat Notifikasi & Pengingat</span>
                                </div>
                                <ArrowRight className="w-4 h-4" />
                            </DebouncedPrefetchLink>
                        </div>

                        {/* Logout Button */}
                        <NeoButton
                            variant="danger"
                            size="md"
                            className="w-full justify-center text-xs font-heading font-bold py-3"
                            onClick={() => {
                                setAccountSheetOpen(false);
                                router.post('/logout');
                            }}
                        >
                            <LogOut className="w-4 h-4 mr-1" />
                            Keluar dari Akun Aksara
                        </NeoButton>
                              </div>
                          </div>,
                          document.body
                      )
                    : null)}
            <PwaIosGuideModal isOpen={showIosGuide} onClose={() => setShowIosGuide(false)} />
        </>
    );
}
