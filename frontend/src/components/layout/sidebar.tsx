'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Upload,
    BarChart3,
    MessageSquare,
    Settings,
    LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';

const navItems = [
    { icon: LayoutDashboard, label: 'Overview', href: '/dashboard' },
    { icon: Upload, label: 'Upload Data', href: '/dashboard/uploads' },
    { icon: BarChart3, label: 'Analytics', href: '/dashboard/analytics' },
    { icon: MessageSquare, label: 'AI Chat', href: '/dashboard/chat' },
];

const bottomItems = [
    { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
];

export function Sidebar() {
    const pathname = usePathname();
    const logout = useAuthStore((state) => state.logout);

    return (
        <aside className="w-64 h-screen bg-background/80 backdrop-blur-xl border-r border-border flex flex-col h-full sticky top-0 z-30">
            <div className="p-6">
                <div className="flex items-center gap-3 mb-8 px-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center shadow-lg shadow-primary/20">
                        <span className="text-white font-bold text-lg">I</span>
                    </div>
                    <span className="text-lg font-bold tracking-tight text-foreground">InsightForge</span>
                </div>

                <div className="mb-6 px-2">
                    <button className="w-full flex items-center justify-between p-2 rounded-lg border border-border bg-card/50 hover:bg-accent transition-colors text-sm">
                        <span className="font-medium text-foreground">Acme Corp</span>
                        <span className="text-xs text-muted-foreground">Free</span>
                    </button>
                </div>

                <nav className="space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 group text-sm font-medium',
                                    isActive
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                                )}
                            >
                                <item.icon className={cn('w-4 h-4', isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="mt-auto p-6 border-t border-border space-y-1">
                {bottomItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
                    >
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                    </Link>
                ))}
                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-red-500 hover:text-red-600 hover:bg-red-500/10 transition-all text-left"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}
