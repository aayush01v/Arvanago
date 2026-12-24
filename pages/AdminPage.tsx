import React, { useState } from 'react';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminDashboard from '../components/admin/AdminDashboard';
import type { AdminTab } from '../components/admin/adminAnalyticsData';
import CourseManager from '../components/admin/CourseManager';
import UserManagement from '../components/admin/UserManagement';
import AdminSettings from '../components/admin/AdminSettings';
import CouponManager from '../components/admin/CouponManager';
import { useAdminStats } from '../hooks/useAdminStats';
import { ChevronRight, Clock, Menu } from 'lucide-react';

const AdminBlogPage = React.lazy(() => import('./AdminBlogPage'));
const AdminStorefront = React.lazy(() => import('../components/admin/AdminStorefront'));

const TAB_META: Record<AdminTab, { title: string; subtitle: string }> = {
    dashboard: {
        title: 'Analytics & Matrices',
        subtitle: 'Revenue trends, engagement heatmaps, cohort retention, and conversion telemetry',
    },
    courses: {
        title: 'Courses',
        subtitle: 'Create, publish, and organize interactive simulations and lessons',
    },
    store: {
        title: 'Storefront',
        subtitle: 'Manage hardware bundles, pricing, inventory, and product reviews',
    },
    coupons: {
        title: 'Coupons',
        subtitle: 'Configure promotional codes for courses and student gear',
    },
    blog: {
        title: 'Blog & Articles',
        subtitle: 'Write and publish guides, exam prep insights, and release notes',
    },
    users: {
        title: 'Users & Roles',
        subtitle: 'Manage learner accounts, permissions, and enrollment access',
    },
    settings: {
        title: 'Settings',
        subtitle: 'Configure platform identity, support email, and availability controls',
    },
};

const TabFallback: React.FC = () => (
    <div className="flex items-center justify-center min-h-[360px]">
        <div className="w-10 h-10 border-4 border-dashed rounded-full animate-spin border-brand-primary" />
    </div>
);

const AdminPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const stats = useAdminStats();

    const meta = TAB_META[activeTab];

    const renderContent = () => {
        if (stats.loading && activeTab === 'dashboard') {
            return <TabFallback />;
        }

        switch (activeTab) {
            case 'dashboard':
                return <AdminDashboard stats={stats} onNavigateTab={setActiveTab} />;
            case 'courses':
                return <CourseManager />;
            case 'store':
                return (
                    <React.Suspense fallback={<TabFallback />}>
                        <AdminStorefront />
                    </React.Suspense>
                );
            case 'coupons':
                return <CouponManager />;
            case 'blog':
                return (
                    <React.Suspense fallback={<TabFallback />}>
                        <AdminBlogPage />
                    </React.Suspense>
                );
            case 'users':
                return <UserManagement />;
            case 'settings':
                return <AdminSettings />;
            default:
                return null;
        }
    };

    return (
        <div className="flex min-h-screen bg-[#070b14] text-white font-sans selection:bg-brand-primary/30 relative">
            <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(43,131,198,0.12),_transparent_55%)]" />

            <AdminSidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <main className="relative flex-1 overflow-y-auto max-h-screen">
                <div className="max-w-[1600px] mx-auto p-4 md:p-8">
                    <header className="mb-6 flex flex-col md:flex-row justify-between md:items-center gap-4 pb-5 border-b border-white/[0.07]">
                        <div className="flex items-start sm:items-center gap-3.5">
                            <button
                                type="button"
                                onClick={() => setIsSidebarOpen(true)}
                                className="p-2 -ml-1 text-slate-400 hover:text-white md:hidden hover:bg-white/10 rounded-xl transition-colors"
                                aria-label="Open navigation"
                            >
                                <Menu className="w-6 h-6" />
                            </button>
                            <div>
                                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                                    <span>Admin</span>
                                    <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                                    <span className="text-brand-secondary font-medium">{meta.title}</span>
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                                    {meta.title}
                                </h2>
                                <p className="text-sm text-slate-400 mt-0.5">{meta.subtitle}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 self-start md:self-auto">
                            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-slate-300">
                                <Clock className="w-3.5 h-3.5 text-brand-secondary" />
                                Synced just now
                            </span>
                        </div>
                    </header>

                    {renderContent()}
                </div>
            </main>
        </div>
    );
};

export default AdminPage;
