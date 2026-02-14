'use client';

import { useAuthStore } from '@/store/auth-store';
import { User, Shield, CreditCard, Bell } from 'lucide-react';

export default function SettingsPage() {
    const user = useAuthStore((state) => state.user);

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold text-foreground mb-2 tracking-tight">Settings</h1>
                <p className="text-muted-foreground">Manage your account and organization preferences.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <aside className="space-y-1">
                    {[
                        { label: 'Profile', icon: User, active: true },
                        { label: 'Security', icon: Shield, active: false },
                        { label: 'Billing', icon: CreditCard, active: false },
                        { label: 'Notifications', icon: Bell, active: false },
                    ].map((item, i) => (
                        <button
                            key={i}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${item.active
                                ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm'
                                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                }`}
                        >
                            <item.icon className="w-5 h-5" />
                            <span>{item.label}</span>
                        </button>
                    ))}
                </aside>

                <div className="md:col-span-2 space-y-6">
                    <div className="p-8 glass-card rounded-xl space-y-8">
                        <h3 className="text-xl font-semibold text-foreground">General Information</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Email Address</label>
                                <div className="w-full px-4 py-3 glass-panel rounded-xl text-foreground text-sm border border-border">
                                    {user?.email}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Plan</label>
                                <div className="w-full px-4 py-3 glass-panel rounded-xl text-primary font-semibold text-sm flex items-center justify-between border border-border">
                                    Free Developer
                                    <button className="text-[10px] bg-primary/10 px-2 py-0.5 rounded text-primary border border-primary/20 hover:bg-primary/20 transition-colors uppercase tracking-wide font-bold">Upgrade</button>
                                </div>
                            </div>
                        </div>

                        <div className="pt-8 border-t border-border">
                            <h3 className="text-xl font-semibold text-foreground mb-6">Danger Zone</h3>
                            <div className="p-6 rounded-xl bg-destructive/5 border border-destructive/20 flex items-center justify-between hover:bg-destructive/10 transition-colors cursor-pointer group">
                                <div>
                                    <p className="text-destructive font-medium group-hover:text-destructive-foreground transition-colors">Delete Organization</p>
                                    <p className="text-sm text-destructive/60">Permanently remove all data and uploads.</p>
                                </div>
                                <button className="px-5 py-2.5 bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-lg text-sm font-semibold transition-all shadow-lg shadow-destructive/20">
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
