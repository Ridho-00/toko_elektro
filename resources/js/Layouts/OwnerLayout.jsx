import { Link, usePage } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';

export default function OwnerLayout({ children }) {
    const user = usePage().props.auth.user;
    const currentUrl = usePage().url;

    // Check active route
    const isRouteActive = (path) => {
        return currentUrl.startsWith(path);
    };

    const sidebarItems = [
        {
            label: 'Dashboard',
            path: '/dashboard',
            icon: (
                <svg className="w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            )
        },
        {
            label: 'Inventory',
            path: '/products',
            icon: (
                <svg className="w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m-8-4V14M4 7v10l8 4" />
                </svg>
            )
        },
        {
            label: 'Stok Masuk',
            path: '/stocks',
            icon: (
                <svg className="w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
            )
        },
        {
            label: 'Status Shift',
            path: '/attendance',
            icon: (
                <svg className="w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            )
        },
        {
            label: 'POS Kasir',
            path: '/pos',
            icon: (
                <svg className="w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
            )
        }
    ];

    return (
        <div className="min-h-screen bg-[#F5F6F8] font-sans antialiased text-[#1A1D23] flex">
            {/* Sidebar (Left Panel) */}
            <aside className="w-64 bg-[#FFFFFF] border-r border-[#E2E5EA] flex flex-col fixed h-full z-20">
                {/* Logo Section */}
                <div className="h-16 flex items-center px-6 border-b border-[#E2E5EA] gap-3 bg-[#FFFFFF]">
                    <div className="p-1 bg-[#2563EB] rounded-lg">
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    <span className="font-extrabold text-xl tracking-tight text-[#1A1D23]">TOKO ELEKTRO</span>
                </div>

                {/* Navigation Items */}
                <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto bg-[#FFFFFF]">
                    {sidebarItems.map((item, idx) => {
                        const active = isRouteActive(item.path);
                        return (
                            <Link
                                key={idx}
                                href={item.path}
                                className={`flex items-center px-4 py-3 rounded-lg text-base font-semibold transition duration-150 ${
                                    active
                                        ? 'bg-[#2563EB]/10 text-[#2563EB] border-l-4 border-[#2563EB] pl-3'
                                        : 'text-[#6B7280] hover:bg-[#F5F6F8] hover:text-[#1A1D23]'
                                }`}
                            >
                                {item.icon}
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer Section (User Info & Logout) */}
                <div className="p-4 border-t border-[#E2E5EA] bg-[#FFFFFF] flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#2563EB]/10 flex items-center justify-center font-bold text-[#2563EB]">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-[#1A1D23] truncate">{user.name}</p>
                            <p className="text-xs text-[#6B7280] truncate capitalize">Owner</p>
                        </div>
                    </div>
                    
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="w-full py-2.5 px-4 bg-[#F5F6F8] hover:bg-[#DC2626]/10 hover:text-[#DC2626] text-[#6B7280] font-bold rounded-lg text-sm transition duration-150 flex items-center justify-center gap-2 border border-[#E2E5EA] hover:border-[#DC2626]/20 cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Keluar
                    </Link>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 pl-64 min-h-screen flex flex-col">
                <main className="flex-1 p-8 bg-[#F5F6F8]">
                    {children}
                </main>
            </div>
        </div>
    );
}
