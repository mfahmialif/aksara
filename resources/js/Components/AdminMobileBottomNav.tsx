import React from 'react';
import { usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import DebouncedPrefetchLink from './DebouncedPrefetchLink';
import {
    LayoutDashboard, Settings, Users, Bell, ClipboardList
} from 'lucide-react';

export default function AdminMobileBottomNav() {
    const { auth } = usePage<PageProps>().props;
    const url = usePage().url;
    const admin = auth.admin;

    if (!admin) {
        return null;
    }

    const isDashboardActive = url === '/admin';
    const isSettingsActive = url.startsWith('/admin/settings');
    const isUsersActive = url.startsWith('/admin/users');
    const isRemindersActive = url.startsWith('/admin/reminders');
    const isLogsActive = url.startsWith('/admin/logs');

    return (
        <nav
            aria-label="Navigasi Bawah Admin Mobile"
            className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-xs border-t-[1.5px] border-neutral-900 select-none pb-[env(safe-area-inset-bottom,0px)]"
        >
            <div className="flex items-stretch justify-around h-15 sm:h-16 px-1 py-1.5 gap-1">
                {/* 1. Dashboard */}
                <DebouncedPrefetchLink
                    href="/admin"
                    className={`flex-1 flex flex-col items-center justify-center rounded-xl py-1 px-0.5 transition-all relative ${
                        isDashboardActive
                            ? 'bg-[#FFE066] text-neutral-900 font-bold border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                            : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/50 font-semibold'
                    }`}
                >
                    <LayoutDashboard className={`w-4.5 h-4.5 sm:w-5 sm:h-5 ${isDashboardActive ? 'stroke-[2.25px]' : 'stroke-[1.75px]'} transition-transform`} />
                    <span className="text-[9px] sm:text-[10px] font-heading mt-0.5 tracking-tight leading-none text-center">
                        Dashboard
                    </span>
                </DebouncedPrefetchLink>

                {/* 2. Pengaturan */}
                <DebouncedPrefetchLink
                    href="/admin/settings"
                    className={`flex-1 flex flex-col items-center justify-center rounded-xl py-1 px-0.5 transition-all relative ${
                        isSettingsActive
                            ? 'bg-[#D7CCFA] text-neutral-900 font-bold border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                            : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/50 font-semibold'
                    }`}
                >
                    <Settings className={`w-4.5 h-4.5 sm:w-5 sm:h-5 ${isSettingsActive ? 'stroke-[2.25px]' : 'stroke-[1.75px]'} transition-transform`} />
                    <span className="text-[9px] sm:text-[10px] font-heading mt-0.5 tracking-tight leading-none text-center">
                        Pengaturan
                    </span>
                </DebouncedPrefetchLink>

                {/* 3. Pengguna */}
                <DebouncedPrefetchLink
                    href="/admin/users"
                    className={`flex-1 flex flex-col items-center justify-center rounded-xl py-1 px-0.5 transition-all relative ${
                        isUsersActive
                            ? 'bg-[#BDEFD0] text-neutral-900 font-bold border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                            : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/50 font-semibold'
                    }`}
                >
                    <Users className={`w-4.5 h-4.5 sm:w-5 sm:h-5 ${isUsersActive ? 'stroke-[2.25px]' : 'stroke-[1.75px]'} transition-transform`} />
                    <span className="text-[9px] sm:text-[10px] font-heading mt-0.5 tracking-tight leading-none text-center">
                        Pengguna
                    </span>
                </DebouncedPrefetchLink>

                {/* 4. Log Pengingat */}
                <DebouncedPrefetchLink
                    href="/admin/reminders"
                    className={`flex-1 flex flex-col items-center justify-center rounded-xl py-1 px-0.5 transition-all relative ${
                        isRemindersActive
                            ? 'bg-[#BDEEF9] text-neutral-900 font-bold border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                            : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/50 font-semibold'
                    }`}
                >
                    <Bell className={`w-4.5 h-4.5 sm:w-5 sm:h-5 ${isRemindersActive ? 'stroke-[2.25px]' : 'stroke-[1.75px]'} transition-transform`} />
                    <span className="text-[9px] sm:text-[10px] font-heading mt-0.5 tracking-tight leading-none text-center">
                        Pengingat
                    </span>
                </DebouncedPrefetchLink>

                {/* 5. Log Aktivitas Pro */}
                <DebouncedPrefetchLink
                    href="/admin/logs"
                    className={`flex-1 flex flex-col items-center justify-center rounded-xl py-1 px-0.5 transition-all relative ${
                        isLogsActive
                            ? 'bg-[#FFD1DF] text-neutral-900 font-bold border-[1.5px] border-neutral-900 shadow-[1.5px_1.5px_0px_0px_rgba(23,23,23,1)]'
                            : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/50 font-semibold'
                    }`}
                >
                    <ClipboardList className={`w-4.5 h-4.5 sm:w-5 sm:h-5 ${isLogsActive ? 'stroke-[2.25px]' : 'stroke-[1.75px]'} transition-transform`} />
                    <span className="text-[9px] sm:text-[10px] font-heading mt-0.5 tracking-tight leading-none text-center">
                        Log Pro
                    </span>
                </DebouncedPrefetchLink>
            </div>
        </nav>
    );
}
