import React from 'react';
import { Head } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';

interface MemberLayoutProps {
    title?: string;
    children: React.ReactNode;
    maxWidth?: string;
    noPadding?: boolean;
    header?: React.ReactNode;
    workspaceNav?: React.ReactNode;
    workspaceFolders?: React.ReactNode;
}

export default function MemberLayout({
    title,
    children,
    maxWidth = 'max-w-7xl',
    noPadding = false,
    header,
    workspaceNav,
    workspaceFolders,
}: MemberLayoutProps) {
    return (
        <div className="min-h-screen bg-[#FAF8F4] flex flex-col font-sans text-neutral-900">
            {title && <Head title={title} />}
            <Navbar workspaceNav={workspaceNav} workspaceFolders={workspaceFolders} />

            {header}

            {noPadding ? (
                <main className="flex-1 w-full aksara-page-enter">
                    {children}
                </main>
            ) : (
                <main className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:py-8 aksara-page-enter ${maxWidth}`}>
                    {children}
                </main>
            )}
        </div>
    );
}
