'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api-client';
import { Loader2, Plus, TrendingUp, Users, FileText, Database } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
    const [stats, setStats] = useState({
        totalUploads: 0,
        totalRecords: 0,
        activeUsers: 0,
        revenue: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                const orgsRes = await api.get('/organizations');
                const orgId = orgsRes.data[0]?.id;

                if (orgId) {
                    const statsRes = await api.get(`/organizations/${orgId}/stats`);
                    setStats(statsRes.data);
                }
            } catch (err) {
                console.error('Failed to fetch stats', err);
            } finally {
                setLoading(false);
            }
        }

        fetchStats();
    }, []);

    const statCards = [
        { label: 'Total Revenue', value: `$${stats.revenue.toFixed(2)}`, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        { label: 'Active Users', value: stats.activeUsers.toString(), icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        { label: 'Total Files', value: stats.totalUploads.toString(), icon: FileText, color: 'text-violet-400', bg: 'bg-violet-500/10' },
        { label: 'Total Records', value: stats.totalRecords.toLocaleString(), icon: Database, color: 'text-pink-400', bg: 'bg-pink-500/10' },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground mb-2 tracking-tight">Dashboard Overview</h1>
                    <p className="text-muted-foreground">Real-time insights from your uploaded business data.</p>
                </div>
                <Link
                    href="/dashboard/uploads"
                    className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium shadow-lg shadow-primary/20 hover:bg-primary/90 hover:scale-[1.02] transition-all flex items-center gap-2 w-fit active:scale-95"
                >
                    <Plus className="w-4 h-4" />
                    Upload New Data
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((stat, i) => (
                    <div key={i} className="p-6 glass-card rounded-xl hover:border-primary/20 transition-all group">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                            <div className={`p-2 rounded-lg ${stat.bg}`}>
                                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                            </div>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <h3 className="text-2xl font-bold text-foreground tracking-tight">
                                {loading ? <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /> : stat.value}
                            </h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-8 glass-panel rounded-xl min-h-[400px] flex flex-col relative overflow-hidden">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            AI Weekly Summary
                        </h3>
                        <span className="text-xs text-muted-foreground px-2 py-1 bg-secondary rounded-md border border-border">Updated 2m ago</span>
                    </div>

                    {stats.totalUploads === 0 && !loading ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center">
                            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-6 border border-border/50">
                                <Database className="w-8 h-8 text-muted-foreground/50" />
                            </div>
                            <h3 className="text-xl font-semibold text-foreground mb-2">No data available</h3>
                            <p className="text-muted-foreground max-w-sm mb-6">
                                Upload sales data to generate your weekly AI summary.
                            </p>
                            <Link href="/dashboard/uploads" className="text-sm text-primary hover:underline">Go to Uploads &rarr;</Link>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="p-5 rounded-lg bg-primary/5 border border-primary/10">
                                <p className="text-foreground leading-relaxed">
                                    <span className="font-semibold text-primary">Insight:</span> Your revenue growth is stabilizing. While total files increased, user activity remains steady. Consider analyzing the <strong>Summer Sale</strong> dataset for conversion opportunities tailored to your active user base.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 rounded-lg bg-card/40 border border-border">
                                    <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Top Category</p>
                                    <p className="text-foreground font-medium flex items-center gap-2">
                                        Electronics
                                        <span className="text-xs text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded flex items-center">
                                            <TrendingUp className="w-3 h-3 mr-1" />
                                            +12%
                                        </span>
                                    </p>
                                </div>
                                <div className="p-4 rounded-lg bg-card/40 border border-border">
                                    <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Predicted Growth</p>
                                    <p className="text-foreground font-medium">~$12,500 <span className="text-muted-foreground font-normal text-xs">next month</span></p>
                                </div>
                            </div>

                            <div className="mt-auto">
                                <Link
                                    href="/dashboard/analytics"
                                    className="inline-flex items-center text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                                >
                                    View Full Analytics Report &rarr;
                                </Link>
                            </div>
                        </div>
                    )}
                </div>

                <div className="glass-panel p-6 rounded-xl flex flex-col h-full">
                    <h3 className="text-lg font-semibold text-foreground mb-6">System Status</h3>
                    <div className="space-y-4">
                        <div className="flex items-start gap-4 p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/10 hover:bg-emerald-500/10 transition-colors">
                            <div className="mt-1 w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                            <div className="flex-1">
                                <p className="text-sm text-foreground font-medium">Systems Operational</p>
                                <p className="text-xs text-muted-foreground mt-1">All analytic nodes are healthy.</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4 p-4 rounded-lg bg-violet-500/5 border border-violet-500/10 hover:bg-violet-500/10 transition-colors">
                            <div className="mt-1 w-2 h-2 bg-violet-500 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.5)]" />
                            <div className="flex-1">
                                <p className="text-sm text-foreground font-medium">AI Agent Idle</p>
                                <p className="text-xs text-muted-foreground mt-1">Ready for complex queries.</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-auto pt-6">
                        <div className="p-4 rounded-lg bg-muted/30 border border-border">
                            <p className="text-[10px] text-muted-foreground mb-2 uppercase tracking-widest font-bold">Quick Tip</p>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Uploading larger datasets allows the AI to find subtle correlations in your regional sales data.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
