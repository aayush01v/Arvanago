import React from 'react';
import {
    ArrowLeft,
    BookOpen,
    FileText,
    LayoutDashboard,
    LogOut,
    Settings,
    ShoppingBag,
    Tag,
    Users,
    X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { AdminTab } from './adminAnalyticsData';
import { signOutUser } from '@/services/authService';

interface AdminSidebarProps {
    activeTab: AdminTab;
    setActiveTab: (tab: AdminTab) => void;
    isOpen?: boolean;
    onClose?: () => void;
}

const MENU_SECTIONS: {
    heading: string;
    items: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[];
}[] = [
    {
        heading: 'Overview',
        items: [{ id: 'dashboard', label: 'Analytics & Matrices', icon: LayoutDashboard }],
    },
    {
        heading: 'Catalog & Growth',
        items: [
            { id: 'courses', label: 'Courses', icon: BookOpen },
            { id: 'store', label: 'Storefront', icon: ShoppingBag },
            { id: 'coupons', label: 'Coupons', icon: Tag },
            { id: 'blog', label: 'Blog & Articles', icon: FileText },
        ],
    },
    {
        heading: 'Platform',
        items: [
            { id: 'users', label: 'Users & Roles', icon: Users },
            { id: 'settings', label: 'Settings', icon: Settings },
        ],
    },
];

const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeTab, setActiveTab, isOpen = false, onClose }) => {
    const navigate = useNavigate();

    const handleLogout = async () => {
        await signOutUser();
        navigate('/');
    };

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 h-screen bg-slate-950/95 backdrop-blur-xl border-r border-white/[0.08] flex flex-col transition-transform duration-300 md:translate-x-0 md:static ${
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="p-5 border-b border-white/[0.08] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-brand-primary/25">
                            ES
                        </div>
                        <div>
                            <h1 className="text-base font-bold text-white leading-tight">Admin Console</h1>
                            <p className="text-[11px] text-slate-400">EduSimulate Control</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg md:hidden transition-colors"
                        aria-label="Close sidebar"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-5 overflow-y-auto">
                    {MENU_SECTIONS.map((section) => (
                        <div key={section.heading}>
                            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                {section.heading}
                            </p>
                            <div className="space-y-1">
                                {section.items.map((item) => {
                                    const isActive = activeTab === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => {
                                                setActiveTab(item.id);
                                                onClose?.();
                                            }}
                                            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                                                isActive
                                                    ? 'bg-brand-primary/20 text-white border border-brand-primary/40 shadow-[0_0_20px_rgba(43,131,198,0.2)]'
                                                    : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100 border border-transparent'
                                            }`}
                                        >
                                            <item.icon
                                                className={`w-4 h-4 flex-shrink-0 ${
                                                    isActive ? 'text-brand-secondary' : 'text-slate-400'
                                                }`}
                                            />
                                            <span className="font-medium truncate">{item.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                <div className="p-4 border-t border-white/[0.08] space-y-1.5">
                    <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 text-slate-400" />
                        <span className="font-medium">Back to App</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default AdminSidebar;
