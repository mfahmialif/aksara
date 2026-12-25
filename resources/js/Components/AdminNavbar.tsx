import React from 'react';
import { router, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import DebouncedPrefetchLink from './DebouncedPrefetchLink';
import {
    LayoutDashboard, Settings, Users, Bell, LogOut,
    ClipboardList
} from 'lucide-react';
import NeoButton from './UI/NeoButton';
import AdminMobileBottomNav from './AdminMobileBottomNav';
import FlashAlertBanner from './UI/FlashAlertBanner';

export default function AdminNavbar() {
    const { auth, flash } = usePage<PageProps>().props;
    const url = usePage().url;
    const admin = auth.admin;

    const handleLogout = () => {
        router.post('/admin/logout');
    };

    const isDashboard = url === '/admin';
    const isSettings = url.startsWith('/admin/settings');
    const isUsers = url.startsWith('/admin/users');
    const isReminders = url.startsWith('/admin/reminders');
    const isLogs = url.startsWith('/admin/logs');

    return (
        <>
            <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-xs border-b-[1.5px] border-neutral-900">
                <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-4">
                        {/* Brand & Desktop Navigation */}
                        <div className="flex items-center gap-3 lg:gap-6 min-w-0">
                            <DebouncedPrefetchLink href="/admin" className="flex items-center gap-2 sm:gap-3 shrink-0">
                                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center overflow-hidden bg-neutral-900 p-1">
                                    <img src="/logo.png" alt="Aksara Admin" className="w-full h-full object-contain" />
                                </div>
                                <div className="min-w-0">
                                    <span className="font-heading font-bold text-base sm:text-lg tracking-tight text-neutral-900 block leading-none truncate">
                                        Aksara<span className="text-rose-500">Admin</span>
                                    </span>
                                    <span className="text-[9px] sm:text-[10px] font-medium text-neutral-500 tracking-wide font-mono hidden xs:block mt-0.5">
                                        aksara.barakode.id
                                    </span>
                                </div>
                            </DebouncedPrefetchLink>

                            <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 overflow-x-auto py-1">
                                <DebouncedPrefetchLink
                                    href="/admin"
                                    className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-lg font-heading font-semibold text-xs text-neutral-900 border-[1.5px] transition-all whitespace-nowrap ${
                                        isDashboard
                                            ? 'bg-[#FFE066] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]'
                                            : 'border-transparent hover:border-neutral-900/20 hover:bg-white'
                                    }`}
                                >
                                    <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                                    <span>Dashboard</span>
                                </DebouncedPrefetchLink>

                                <DebouncedPrefetchLink
                                    href="/admin/settings"
                                    className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-lg font-heading font-semibold text-xs text-neutral-900 border-[1.5px] transition-all whitespace-nowrap ${
                                        isSettings
                                            ? 'bg-[#D7CCFA] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]'
                                            : 'border-transparent hover:border-neutral-900/20 hover:bg-white'
                                    }`}
                                >
                                    <Settings className="w-3.5 h-3.5 shrink-0" />
                                    <span>Pengaturan</span>
                                </DebouncedPrefetchLink>

                                <DebouncedPrefetchLink
                                    href="/admin/users"
                                    className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-lg font-heading font-semibold text-xs text-neutral-900 border-[1.5px] transition-all whitespace-nowrap ${
                                        isUsers
                                            ? 'bg-[#BDEFD0] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]'
                                            : 'border-transparent hover:border-neutral-900/20 hover:bg-white'
                                    }`}
                                >
                                    <Users className="w-3.5 h-3.5 shrink-0" />
                                    <span>Pengguna</span>
                                </DebouncedPrefetchLink>

                                <DebouncedPrefetchLink
                                    href="/admin/reminders"
                                    className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-lg font-heading font-semibold text-xs text-neutral-900 border-[1.5px] transition-all whitespace-nowrap ${
                                        isReminders
                                            ? 'bg-[#BDEEF9] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]'
                                            : 'border-transparent hover:border-neutral-900/20 hover:bg-white'
                                    }`}
                                >
                                    <Bell className="w-3.5 h-3.5 shrink-0" />
                                    <span>Log Pengingat</span>
                                </DebouncedPrefetchLink>

                                <DebouncedPrefetchLink
                                    href="/admin/logs"
                                    className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-lg font-heading font-semibold text-xs text-neutral-900 border-[1.5px] transition-all whitespace-nowrap ${
                                        isLogs
                                            ? 'bg-[#FFD1DF] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)]'
                                            : 'border-transparent hover:border-neutral-900/20 hover:bg-white'
                                    }`}
                                >
                                    <ClipboardList className="w-3.5 h-3.5 shrink-0" />
                                    <span>Log Aktivitas Pro</span>
                                </DebouncedPrefetchLink>
                            </nav>
                        </div>

                        {/* Right: Admin Profile & Logout */}
                        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-[#FFD0D0] border-[1.5px] border-neutral-900 shadow-[2px_2px_0px_0px_rgba(23,23,23,1)] flex items-center justify-center font-heading font-bold text-neutral-900 text-xs shrink-0 select-none">
                                    {admin?.name?.charAt(0).toUpperCase() || 'A'}
                                </div>
                                <div className="hidden sm:block text-right">
                                    <p className="text-xs font-heading font-bold text-neutral-900 leading-tight truncate max-w-[150px]">
                                        {admin?.name}
                                    </p>
                                    <p className="text-[10px] text-neutral-500 font-semibold uppercase tracking-wider">
                                        {admin?.role || 'Admin'}
                                    </p>
                                </div>
                            </div>

                            <NeoButton
                                variant="danger"
                                size="sm"
                                onClick={handleLogout}
                                className="cursor-pointer shrink-0"
                                title="Keluar dari Panel Admin"
                            >
                                <LogOut className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Keluar</span>
                            </NeoButton>
                        </div>
                    </div>
                </div>

                {/* Floating Flash Toast */}
                <FlashAlertBanner success={flash.success} error={flash.error} flashId={flash.id} />
            </header>

            {/* Mobile Bottom Navigation Bar */}
            <AdminMobileBottomNav />
        </>
    );
}
