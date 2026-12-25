import React, { useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import PublicLayout from '@/Layouts/PublicLayout';
import HeroSection from './components/HeroSection';
import FeaturesSection from './components/FeaturesSection';
import HierarchySection from './components/HierarchySection';
import MobileOnboarding from './components/MobileOnboarding';
import { isStandalonePwa } from '@/utils/pwa';

export default function Welcome() {
    const { auth, flash } = usePage<PageProps>().props;
    const user = auth?.user || null;

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const stayOnHome = new URLSearchParams(window.location.search).get('stay') === '1';
        if (user && isStandalonePwa() && !stayOnHome) {
            router.visit('/app', { replace: true });
        }
    }, [user]);

    return (
        <PublicLayout title="Aksara - Catatan & Tugas Kolaboratif" hideMobileChrome>
            <MobileOnboarding
                user={user}
                flashError={flash.error}
                flashSuccess={flash.success}
                flashInfo={(flash as any).info}
            />

            <div className="hidden md:block">
                <HeroSection
                    flashError={flash.error}
                    flashSuccess={flash.success}
                    flashInfo={(flash as any).info}
                />
                <FeaturesSection />
                <HierarchySection />
            </div>
        </PublicLayout>
    );
}
