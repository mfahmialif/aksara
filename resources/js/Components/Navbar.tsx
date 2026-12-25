import React, { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { PageProps, AppNotification } from '@/types';
import NeoButton from './UI/NeoButton';
import {
    LogOut, Settings, Sparkles, Bell, Check, Archive, Clock, ExternalLink,
    FolderKanban, Sliders, ChevronDown
} from 'lucide-react';
import DebouncedPrefetchLink from './DebouncedPrefetchLink';
import MobileBottomNav from './MobileBottomNav';
import FlashAlertBanner from './UI/FlashAlertBanner';
import { PwaInstallButton } from './UI/PwaInstallPrompt';
import { handlePwaTabNavigation } from '@/utils/pwaNavigation';

interface NavbarProps {
    workspaceNav?: React.ReactNode;
    workspaceFolders?: React.ReactNode;
}

export default function Navbar({ workspaceNav, workspaceFolders }: NavbarProps = {}) {
    const { auth, flash, notifications_summary } = usePage<PageProps>().props;
    const currentUrl = usePage().url;
    const user = auth.user;
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [avatarError, setAvatarError] = useState(false);

    const isWorkspaceActive = currentUrl === '/app' || (currentUrl.startsWith('/app') && !currentUrl.includes('settings'));
    const isNotificationsActive = currentUrl.startsWith('/notifications');
    const isPreferencesActive = currentUrl.startsWith('/settings');
    const unreadCount = notifications_summary?.unread_count ?? 0;

    const handleLogout = () => {
        router.post('/logout');
    };

    const handleMarkAsRead = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        router.post(`/notifications/${id}/read`, {}, { preserveScroll: true });
    };

    const handleArchive = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        router.post(`/notifications/${id}/archive`, {}, { preserveScroll: true });
    };

    const handleMarkAllAsRead = () => {
        router.post('/notifications/read-all', {}, { preserveScroll: true });
    };

    const handleNotificationClick = (notif: AppNotification) => {
        if (!notif.read_at) {
            router.post(`/notifications/${notif.id}/read`, {}, { preserveScroll: true });
        }
        setDropdownOpen(false);
        if (notif.action_url) {
            router.visit(notif.action_url);
        }
    };

    return (
        <>
            <header className="sticky top-0 z-40 bg-[#FAF8F4]/90 backdrop-blur-md border-b-[1.5px] border-neutral-900 shadow-[0_2px_0_0_rgba(23,23,23,0.06)]">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-4">
                    {/* Brand */}
                    <div className={`items-center gap-3 shrink-0 ${workspaceNav ? 'hidden md:flex' : 'flex'}`}>
                        <DebouncedPrefetchLink
                            href={user ? '/app' : '/'}
                            onClick={(e) => {
                                if (user) {
                                    handlePwaTabNavigation(e, '/app');
                                }
                            }}
                            className="flex items-center gap-2.5 group px-1.5 py-1 -ml-1.5 rounded-xl hover:bg-white/80 transition-colors"
                        >
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-neutral-900 border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center p-1 group-hover:-rotate-3 transition-transform shrink-0">
                                <img src="/logo.png" alt="Aksara" className="w-full h-full object-contain" />
                            </div>
                            <div className="flex flex-col">
                                <div className="flex items-center gap-1.5">
                                    <span className="font-heading font-bold text-base sm:text-lg tracking-tight text-neutral-900 leading-none">
                                        Aksara
                                    </span>
                                    <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-full bg-[#FFE066] border border-neutral-900 text-[9px] font-heading font-bold text-neutral-900 leading-none">
                                        Notes
                                    </span>
                                </div>
                                <span className="text-[9px] sm:text-[10px] font-medium text-neutral-500 font-mono tracking-wide mt-0.5">
                                    aksara.barakode.id
                                </span>
                            </div>
                        </DebouncedPrefetchLink>
                    </div>

                    {/* Divider between brand and workspaceNav */}
                    {workspaceNav && (
                        <div className="hidden md:block h-6 w-px bg-neutral-900/15 mx-1 lg:mx-2 shrink-0" />
                    )}

                    {/* Center: Workspace Navigation OR Desktop Member Pill Dock */}
                    {workspaceNav ? (
                        <div className="flex-1 min-w-0 flex items-center">
                            {workspaceNav}
                        </div>
                    ) : user ? (
                        <nav
                            aria-label="Navigasi Utama"
                            className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-white/90 border-[1.5px] border-neutral-900/20 shadow-[2px_2px_0px_0px_rgba(23,23,23,0.06)]"
                        >
                            <DebouncedPrefetchLink
                                href="/app"
                                onClick={(e) => handlePwaTabNavigation(e, '/app')}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-heading font-bold text-xs transition-all ${
                                    isWorkspaceActive
                                        ? 'bg-[#FFE066] text-neutral-900 border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/80 border-[1.5px] border-transparent'
                                }`}
                            >
                                <FolderKanban className="w-3.5 h-3.5" />
                                <span>Ruang Kerja</span>
                            </DebouncedPrefetchLink>

                            <DebouncedPrefetchLink
                                href="/notifications"
                                onClick={(e) => handlePwaTabNavigation(e, '/notifications')}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-heading font-bold text-xs transition-all ${
                                    isNotificationsActive
                                        ? 'bg-[#D7CCFA] text-neutral-900 border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/80 border-[1.5px] border-transparent'
                                }`}
                            >
                                <Bell className="w-3.5 h-3.5" />
                                <span>Notifikasi</span>
                                {unreadCount > 0 && (
                                    <span className="px-1.5 py-0.2 rounded-full bg-[#FF7E7E] text-neutral-900 border border-neutral-900 text-[10px] font-bold leading-tight">
                                        {unreadCount > 99 ? '99+' : unreadCount}
                                    </span>
                                )}
                            </DebouncedPrefetchLink>

                            <DebouncedPrefetchLink
                                href="/settings/preferences"
                                onClick={(e) => handlePwaTabNavigation(e, '/settings/preferences')}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-heading font-bold text-xs transition-all ${
                                    isPreferencesActive
                                        ? 'bg-[#BDEFD0] text-neutral-900 border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/80 border-[1.5px] border-transparent'
                                }`}
                            >
                                <Sliders className="w-3.5 h-3.5" />
                                <span>Preferensi</span>
                            </DebouncedPrefetchLink>
                        </nav>
                    ) : (
                        <div className="flex-1" />
                    )}

                    {/* Right side */}
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <PwaInstallButton variant="mint" size="sm" compactOnMobile />
                        {user ? (
                            <div className="flex items-center">
                                {/* Profile Dropdown (with integrated Notifications & Unread Badge) */}
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setDropdownOpen(!dropdownOpen)}
                                        className={`relative h-8 sm:h-9 flex items-center gap-1.5 px-1 sm:px-2.5 rounded-xl border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer shrink-0 ${
                                            dropdownOpen ? 'bg-[#FFE066]' : 'bg-white hover:bg-neutral-50'
                                        }`}
                                        aria-expanded={dropdownOpen}
                                        aria-label="Menu Profil & Notifikasi"
                                        title={unreadCount > 0 ? `Profil (${unreadCount} notifikasi belum dibaca)` : 'Menu Profil'}
                                    >
                                        {user.avatar && !avatarError ? (
                                             <img
                                                 src={user.avatar}
                                                 alt={user.name}
                                                 referrerPolicy="no-referrer"
                                                 crossOrigin="anonymous"
                                                 onError={() => setAvatarError(true)}
                                                 className="w-6 h-6 rounded-lg border border-neutral-900 bg-amber-100 object-cover shrink-0"
                                             />
                                        ) : (
                                            <div className="w-6 h-6 rounded-lg bg-[#8CE0A4] border border-neutral-900 flex items-center justify-center font-bold text-xs shrink-0 select-none">
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                        <span className="font-heading font-semibold text-xs sm:text-sm hidden sm:inline-block max-w-[110px] truncate text-neutral-900">
                                            {user.name}
                                        </span>
                                        <ChevronDown className={`w-3.5 h-3.5 text-neutral-600 hidden sm:block transition-transform duration-150 ${dropdownOpen ? 'rotate-180 text-neutral-900' : ''}`} />

                                        {unreadCount > 0 && (
                                            <span className="absolute -top-1.5 -right-1.5 rounded-full bg-[#FF7E7E] text-neutral-900 border-[1.5px] border-neutral-900 font-heading font-bold text-[9px] h-4 min-w-4 px-1 inline-flex items-center justify-center gap-0.5 shadow-[1px_1px_0px_0px_rgba(23,23,23,1)]">
                                                <Bell className="w-2.5 h-2.5 fill-neutral-900 shrink-0" />
                                                <span>{unreadCount > 99 ? '99+' : unreadCount}</span>
                                            </span>
                                        )}
                                    </button>

                                    {dropdownOpen && (
                                        <>
                                            <div className="fixed inset-0 z-10 aksara-backdrop-enter" onClick={() => setDropdownOpen(false)} />
                                            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl border-[1.5px] border-neutral-900 shadow-[4px_4px_0px_0px_rgba(23,23,23,1)] overflow-hidden z-20 aksara-dropdown-enter">
                                                {/* User Info Header */}
                                                <div className="px-4 py-3 border-b border-neutral-200 bg-[#FAF8F4]">
                                                    <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Login Sebagai</p>
                                                    <p className="text-sm font-bold truncate text-neutral-900">{user.name}</p>
                                                    <p className="text-xs text-neutral-500 truncate">{user.email}</p>
                                                </div>

                                                {/* Quick Links */}
                                                <div className="py-1 border-b border-neutral-200">
                                                    <DebouncedPrefetchLink
                                                        href="/app"
                                                        onClick={(e) => {
                                                            if (!handlePwaTabNavigation(e, '/app', () => setDropdownOpen(false))) {
                                                                setDropdownOpen(false);
                                                            }
                                                        }}
                                                        className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-neutral-800 hover:bg-[#FFE066]/40 transition-colors"
                                                    >
                                                        <FolderKanban className="w-4 h-4" />
                                                        Daftar Ruang Kerja
                                                    </DebouncedPrefetchLink>

                                                    <DebouncedPrefetchLink
                                                        href="/settings/preferences"
                                                        onClick={(e) => {
                                                            if (!handlePwaTabNavigation(e, '/settings/preferences', () => setDropdownOpen(false))) {
                                                                setDropdownOpen(false);
                                                            }
                                                        }}
                                                        className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-neutral-800 hover:bg-[#FFE066]/40 transition-colors"
                                                    >
                                                        <Settings className="w-4 h-4" />
                                                        Preferensi Pengingat
                                                    </DebouncedPrefetchLink>
                                                </div>

                                                {/* Integrated Notifications Section */}
                                                <div className="border-b border-neutral-200">
                                                    <div className="px-4 py-2 bg-[#FFF3BF]/70 border-b border-neutral-200 flex items-center justify-between">
                                                        <div className="flex items-center gap-1.5">
                                                            <Bell className="w-3.5 h-3.5 text-neutral-900" />
                                                            <span className="font-heading font-bold text-xs text-neutral-900">
                                                                Notifikasi
                                                            </span>
                                                            {unreadCount > 0 && (
                                                                <span className="rounded-full bg-[#FF7E7E] text-neutral-900 border border-neutral-900 text-[10px] font-bold px-1.5 py-0.2">
                                                                    {unreadCount} baru
                                                                </span>
                                                            )}
                                                        </div>
                                                        {unreadCount > 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={handleMarkAllAsRead}
                                                                className="text-[11px] font-semibold underline hover:text-neutral-700 cursor-pointer"
                                                            >
                                                                Tandai semua
                                                            </button>
                                                        )}
                                                    </div>

                                                    <div className="max-h-56 overflow-y-auto divide-y divide-neutral-100">
                                                        {!notifications_summary?.recent || notifications_summary.recent.length === 0 ? (
                                                            <div className="px-4 py-4 text-center text-xs font-medium text-neutral-500">
                                                                Belum ada notifikasi baru saat ini.
                                                            </div>
                                                        ) : (
                                                            notifications_summary.recent.slice(0, 4).map((notif) => (
                                                                <div
                                                                    key={notif.id}
                                                                    onClick={() => handleNotificationClick(notif)}
                                                                    className={`px-3.5 py-2.5 transition-colors cursor-pointer flex items-start gap-2.5 hover:bg-neutral-50 ${
                                                                        !notif.read_at ? 'bg-[#FFFDF2]' : 'bg-white'
                                                                    }`}
                                                                >
                                                                    <div className={`w-6 h-6 rounded-lg border border-neutral-900 flex items-center justify-center shrink-0 mt-0.5 ${
                                                                        notif.type === 'reminder' ? 'bg-[#FFD0D0] text-neutral-900' :
                                                                        notif.type === 'collaboration' ? 'bg-[#BDEEF9] text-neutral-900' :
                                                                        'bg-[#D7CCFA] text-neutral-900'
                                                                    }`}>
                                                                        {notif.type === 'reminder' ? (
                                                                            <Clock className="w-3 h-3" />
                                                                        ) : (
                                                                            <Bell className="w-3 h-3" />
                                                                        )}
                                                                    </div>
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="flex items-center justify-between gap-1">
                                                                            <p className="text-xs font-bold text-neutral-900 truncate font-heading">
                                                                                {notif.title}
                                                                            </p>
                                                                            {!notif.read_at && (
                                                                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                                                                            )}
                                                                        </div>
                                                                        <p className="text-[11px] text-neutral-600 line-clamp-2 mt-0.5 leading-snug">
                                                                            {notif.message}
                                                                        </p>
                                                                        <div className="flex items-center justify-between mt-1.5 text-[10px] text-neutral-500 font-medium">
                                                                            <span>{new Date(notif.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                                                                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                                                                {!notif.read_at && (
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={(e) => handleMarkAsRead(notif.id, e)}
                                                                                        className="text-[10px] font-semibold hover:underline text-neutral-900 flex items-center gap-0.5 cursor-pointer"
                                                                                        title="Tandai sudah dibaca"
                                                                                    >
                                                                                        <Check className="w-3 h-3" />
                                                                                        Dibaca
                                                                                    </button>
                                                                                )}
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={(e) => handleArchive(notif.id, e)}
                                                                                    className="text-[10px] font-semibold hover:underline text-neutral-500 flex items-center gap-0.5 cursor-pointer"
                                                                                    title="Arsipkan notifikasi"
                                                                                >
                                                                                    <Archive className="w-3 h-3" />
                                                                                    Arsip
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))
                                                        )}
                                                    </div>

                                                    <div className="px-3 py-2 border-t border-neutral-200 bg-[#FAF8F4] text-center">
                                                        <DebouncedPrefetchLink
                                                            href="/notifications"
                                                            onClick={() => setDropdownOpen(false)}
                                                            className="text-xs font-bold text-neutral-900 hover:underline inline-flex items-center justify-center gap-1.5 font-heading"
                                                        >
                                                            Lihat semua notifikasi
                                                            <ExternalLink className="w-3 h-3" />
                                                        </DebouncedPrefetchLink>
                                                    </div>
                                                </div>

                                                {/* Logout */}
                                                <div className="py-1">
                                                    <button
                                                        type="button"
                                                        onClick={handleLogout}
                                                        className="w-full text-left flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                                    >
                                                        <LogOut className="w-4 h-4" />
                                                        Keluar
                                                    </button>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 sm:gap-3">
                                <a href="/auth/google/redirect">
                                    <NeoButton variant="yellow" size="sm" className="px-2.5 sm:px-3 text-xs">
                                        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                                        <span className="hidden sm:inline">Masuk dengan Google</span>
                                        <span className="sm:hidden">Masuk</span>
                                    </NeoButton>
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile Workspace Folder Strip (< md) */}
            {workspaceFolders && (
                <div className="md:hidden border-t border-neutral-900/15 bg-[#F6F3EC] px-3 py-1.5 overflow-x-auto no-scrollbar">
                    {workspaceFolders}
                </div>
            )}

            {/* Floating Flash Toast with Auto-Close, Progress Bar & Hover Pause */}
            <FlashAlertBanner success={flash.success} error={flash.error} flashId={flash.id} />
        </header>
            <MobileBottomNav />
        </>
    );
}
