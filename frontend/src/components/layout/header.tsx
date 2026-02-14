'use client';

import { useAuthStore } from '@/store/auth-store';
import { Bell, Search, User } from 'lucide-react';

export function Header() {
    const user = useAuthStore((state) => state.user);

    return (

        <header className="h-16 border-b border-border bg-background/80 backdrop-blur-xl px-8 flex items-center justify-between sticky top-0 z-20">
            <div className="flex-1 max-w-xl">
                <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <input
                        type="text"
                        placeholder="Search or type a command..."
                        className="w-full bg-muted/50 border border-transparent focus:border-primary/20 rounded-md py-2 pl-10 pr-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <button className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-all relative">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-background" />
                </button>

                <div className="h-6 w-px bg-border mx-2" />

                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-medium text-foreground leading-none mb-1">{user?.email.split('@')[0]}</p>
                        <p className="text-xs text-muted-foreground">Free Plan</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-indigo-600 p-[1px] shadow-sm">
                        <div className="w-full h-full rounded-full bg-background flex items-center justify-center">
                            <span className="font-bold text-xs text-primary">{user?.email[0].toUpperCase()}</span>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
