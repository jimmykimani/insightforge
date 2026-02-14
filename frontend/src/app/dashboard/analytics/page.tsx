'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api-client';
import { Loader2, TrendingUp, Filter, Calendar, BarChart2 } from 'lucide-react';

export default function AnalyticsPage() {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        async function fetchAnalytics() {
            try {
                const orgsRes = await api.get('/organizations');
                const orgId = orgsRes.data[0]?.id;
                if (orgId) {
                    const res = await api.get(`/organizations/${orgId}/analytics`);
                    setData(res.data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchAnalytics();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
            </div>
        );
    }

    const hasData = data && (data.revenueOverTime.length > 0 || data.categoryBreakdown.length > 0);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground mb-2 tracking-tight">Data Analytics</h1>
                    <p className="text-muted-foreground">Comprehensive view of your business performance trends.</p>
                </div>

                <div className="flex gap-3">
                    <button className="px-4 py-2 glass-panel rounded-lg text-sm text-muted-foreground font-medium flex items-center gap-2 hover:text-foreground hover:bg-muted/50 transition-all">
                        <Calendar className="w-4 h-4" />
                        Last 30 Days
                    </button>
                    <button className="px-4 py-2 glass-panel rounded-lg text-sm text-muted-foreground font-medium flex items-center gap-2 hover:text-foreground hover:bg-muted/50 transition-all">
                        <Filter className="w-4 h-4" />
                        Filters
                    </button>
                </div>
            </div>

            {!hasData ? (
                <div className="p-16 glass-card rounded-xl text-center flex flex-col items-center">
                    <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-6">
                        <BarChart2 className="w-8 h-8 text-muted-foreground/50" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">No analytics available</h3>
                    <p className="text-muted-foreground max-w-sm mx-auto">Upload your sales data to see interactive charts and trends populate in real-time.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Sales Trend Chart */}
                    <div className="p-8 glass-card rounded-xl">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="font-semibold text-foreground flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-primary" />
                                Revenue Growth
                            </h3>
                            <span className="text-xs text-primary bg-primary/10 px-2.5 py-1 rounded-full font-medium">Real-time Data</span>
                        </div>

                        <div className="h-64 flex items-end justify-between gap-2 px-2">
                            {data.revenueOverTime.map((item: any, i: number) => {
                                const max = Math.max(...data.revenueOverTime.map((d: any) => d.amount));
                                const height = (item.amount / max) * 100;
                                return (
                                    <div key={i} className="flex-1 group relative">
                                        <div
                                            style={{ height: `${Math.max(height, 5)}%` }}
                                            className="w-full bg-primary/80 rounded-t-sm transition-all duration-500 hover:bg-primary cursor-pointer hover:shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                                        />
                                        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] text-muted-foreground font-mono rotate-45 origin-left">
                                            {item.date.split('-').slice(1).join('/')}
                                        </div>
                                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 glass-panel px-3 py-1.5 rounded-md text-xs text-foreground opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap shadow-xl">
                                            ${item.amount.toLocaleString()}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Product Mix Chart */}
                    <div className="p-8 glass-card rounded-xl">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="font-semibold text-foreground flex items-center gap-2">
                                <BarChart2 className="w-5 h-5 text-indigo-400" />
                                Category Breakdown
                            </h3>
                        </div>

                        <div className="space-y-6">
                            {data.categoryBreakdown.slice(0, 5).map((item: any, i: number) => {
                                const total = data.categoryBreakdown.reduce((acc: number, cur: any) => acc + cur.value, 0);
                                const percentage = (item.value / total) * 100;
                                const colors = ['bg-primary', 'bg-indigo-500', 'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500'];
                                return (
                                    <div key={i} className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground font-medium">{item.name}</span>
                                            <div className="flex gap-4">
                                                <span className="text-muted-foreground/60 text-xs py-0.5">${item.value.toLocaleString()}</span>
                                                <span className="text-foreground font-bold">{percentage.toFixed(1)}%</span>
                                            </div>
                                        </div>
                                        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                            <div
                                                style={{ width: `${percentage}%` }}
                                                className={`h-full ${colors[i % colors.length]} rounded-full transition-all duration-1000 shadow-[0_0_10px_currentColor]`}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            <div className="p-8 glass-card rounded-xl">
                <h3 className="text-lg font-semibold text-foreground mb-6">AI Prediction</h3>
                <div className="p-6 rounded-lg bg-primary/5 border border-primary/10 flex gap-6 items-center">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-2xl shadow-inner">
                        🔮
                    </div>
                    <div>
                        <p className="text-foreground font-medium mb-1">Regional Insight</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            {data?.regionBreakdown?.length > 0
                                ? `Your top-performing region is ${data.regionBreakdown[0].name}, contributing $${data.regionBreakdown[0].value.toLocaleString()} to your total revenue. We recommend optimizing resource allocation for this territory to maintain momentum.`
                                : "Analyze your regional sales distribution to get automated territory recommendations."
                            }
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
