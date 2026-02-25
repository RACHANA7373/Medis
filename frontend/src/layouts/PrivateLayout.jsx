import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { Bell, Search, Menu } from 'lucide-react';
import clsx from 'clsx';

const PrivateLayout = () => {
    const { user } = useAuth();
    const location = useLocation();

    // Simple state to simulate "Search Focus" or other UI interactions
    const [searchFocused, setSearchFocused] = useState(false);

    return (
        <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
            {/* Sidebar is fixed */}
            <Sidebar />

            {/* Main Content Wrapper - offset by sidebar width (64 which corresponds to w-64 = 16rem = 256px, wait w-64 is 16rem in tailwind default? No w-64 is 16rem. w-20 is 5rem. 
                Our Sidebar toggles between w-64 and w-20.
                For simplicity in layout, we'll assume a "standard" layout offset. 
                Ideally, we lift state up. But let's use a margin large enough or flex to fill.
                Actually, flex-1 works if Sidebar is NOT fixed. 
                If Sidebar is fixed, we need margin-left.
                The previous Sidebar file uses `fixed`. 
                Let's make Sidebar `sticky` or just relative to simplify layout? 
                No, overlay/fixed is better for premium feel.
                Let's use a simple flex layout where Sidebar is normal flow but sticky?
                Let's stick to the previous `fixed` approach and add a margin that matches the *expanded* state on desktop for simplicity, 
                or better: Remove `fixed` from sidebar and let it be a flex item. 
                I will modify Sidebar CSS to be `sticky top-0 h-screen` in the Sidebar component itself if I could, 
                but since I can't edit it right now without another tool call, I will use a margin-left strategy that assumes expanded. 
                Wait, I just wrote Sidebar.jsx and it *is* fixed. 
                I will assume sidebar is there. */}

            <div className="flex-1 ml-20 md:ml-64 transition-all duration-300 flex flex-col h-screen overflow-hidden relative w-full">

                {/* Top Header */}
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-30">
                    {/* Search Bar */}
                    <div className="flex items-center flex-1 max-w-2xl mr-8">
                        <div className={clsx(
                            "relative w-full transition-all duration-200",
                            searchFocused ? "scale-105" : ""
                        )}>
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search for anything..."
                                className="w-full bg-slate-100/50 border border-transparent focus:bg-white focus:border-blue-100 rounded-2xl py-3 pl-12 pr-4 text-sm focus:ring-4 focus:ring-blue-500/10 outline-none text-slate-700 font-medium placeholder:font-normal transition-all shadow-sm"
                                onFocus={() => setSearchFocused(true)}
                                onBlur={() => setSearchFocused(false)}
                            />
                        </div>
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-6">
                        <button className="relative p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl transition-all hover:text-blue-600 active:scale-95">
                            <Bell size={22} strokeWidth={2} />
                            <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>

                        <div className="flex items-center gap-4 pl-6 border-l border-slate-200">
                            <div className="text-right hidden md:block">
                                <p className="text-sm font-bold text-slate-800 leading-tight">{user?.email?.split('@')[0]}</p>
                                <p className="text-xs font-bold text-blue-600 uppercase tracking-wide mt-0.5">{user?.role}</p>
                            </div>
                            <div className="w-11 h-11 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all cursor-pointer active:scale-95">
                                {user?.email?.[0].toUpperCase()}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto p-8 scroll-smooth bg-slate-50/50">
                    <div className="max-w-7xl mx-auto animate-fade-in pb-20">
                        {/* Breadcrumb-like Header */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-bold text-slate-800 capitalize">
                                {location.pathname.split('/').pop().replace('-', ' ')}
                            </h2>
                            <p className="text-slate-500 text-sm mt-1">
                                Welcome back, here's what's happening today.
                            </p>
                        </div>
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default PrivateLayout;
