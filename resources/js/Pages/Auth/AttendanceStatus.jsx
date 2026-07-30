import OwnerLayout from '@/Layouts/OwnerLayout';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';

export default function AttendanceStatus({ activeShift, branch, shiftsHistory }) {
    const { post: clockIn, processing: clockingIn } = useForm();
    const { post: clockOut, processing: clockingOut } = useForm();

    const user = usePage().props.auth.user;
    const isOwner = user.roles && user.roles.includes('owner');

    const Layout = isOwner ? OwnerLayout : AuthenticatedLayout;

    const handleClockIn = (e) => {
        e.preventDefault();
        clockIn(route('attendance.clock-in'));
    };

    const handleClockOut = (e) => {
        e.preventDefault();
        clockOut(route('attendance.clock-out'));
    };

    return (
        <Layout>
            <Head title="Status Absensi" />

            <div className="py-6">
                <div className="mx-auto max-w-lg">
                    
                    {/* Status Card */}
                    <div className="overflow-hidden bg-[#FFFFFF] shadow-sm rounded-2xl border border-[#E2E5EA] p-6 text-center">
                        <div className="mb-4">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                                activeShift
                                    ? 'bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20'
                                    : 'bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20'
                            }`}>
                                <span className={`h-2.5 w-2.5 rounded-full ${activeShift ? 'bg-[#16A34A] animate-pulse' : 'bg-[#DC2626]'}`}></span>
                                {activeShift ? 'Aktif Bertugas' : 'Belum Mulai Shift'}
                            </span>
                        </div>

                        <h3 className="text-2xl font-extrabold text-[#1A1D23]">
                            {branch.name}
                        </h3>
                        <p className="text-xs text-[#6B7280] font-mono mt-1 font-bold">{branch.address}</p>

                        <div className="my-8 flex justify-center">
                            {activeShift ? (
                                <form onSubmit={handleClockOut} className="w-full">
                                    <div className="mb-4 p-4 bg-[#F5F6F8] rounded-xl text-sm text-[#6B7280] border border-[#E2E5EA] font-semibold">
                                        <p>Clock-in sejak:</p>
                                        <p className="font-extrabold text-[#1A1D23] text-base mt-1">
                                            {new Date(activeShift.clock_in).toLocaleString('id-ID')}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <Link
                                            href={isOwner ? route('dashboard') : route('pos.index')}
                                            className="w-full py-3 bg-[#2563EB] hover:bg-[#2563EB]/95 text-white rounded-xl text-base font-bold transition shadow-md shadow-[#2563EB]/25 inline-block cursor-pointer text-center"
                                        >
                                            Masuk ke Aplikasi
                                        </Link>
                                        <button
                                            type="submit"
                                            disabled={clockingOut}
                                            className="w-full py-3 bg-[#DC2626] hover:bg-[#DC2626]/95 text-white rounded-xl text-base font-bold transition shadow-md shadow-[#DC2626]/25 cursor-pointer"
                                        >
                                            Clock Out & Keluar Shift
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <form onSubmit={handleClockIn} className="w-full">
                                    <p className="text-sm text-[#6B7280] mb-5 leading-relaxed font-semibold">
                                        Silakan lakukan Clock-in untuk mulai bertugas hari ini dan mengakses sistem penjualan kasir.
                                    </p>
                                    <button
                                        type="submit"
                                        disabled={clockingIn}
                                        className="w-full py-4 bg-[#16A34A] hover:bg-[#16A34A]/95 text-white rounded-xl text-lg font-bold transition shadow-md shadow-[#16A34A]/25 flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                        </svg>
                                        CLOCK IN SHIFT
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* Shift History */}
                    <div className="mt-6 bg-[#FFFFFF] shadow-sm rounded-2xl border border-[#E2E5EA] p-6">
                        <h4 className="font-extrabold text-base text-[#1A1D23] mb-4 border-b border-[#E2E5EA] pb-3">
                            Riwayat Shift Anda
                        </h4>
                        <div className="space-y-3">
                            {shiftsHistory.length === 0 ? (
                                <p className="text-xs text-[#6B7280] text-center py-4 font-bold">Belum ada riwayat shift.</p>
                            ) : (
                                shiftsHistory.map(s => {
                                    return (
                                        <div key={s.id} className="flex justify-between items-center text-xs p-3 rounded-xl bg-[#F5F6F8] border border-[#E2E5EA] font-semibold text-[#6B7280]">
                                            <div>
                                                <p className="font-bold text-[#1A1D23]">{s.branch?.name}</p>
                                                <p className="mt-1">
                                                    Masuk: {new Date(s.clock_in).toLocaleString('id-ID')}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                {s.clock_out ? (
                                                    <span className="text-[#6B7280] font-bold">
                                                        Selesai: {new Date(s.clock_out).toLocaleTimeString('id-ID')}
                                                    </span>
                                                ) : (
                                                    <span className="text-[#16A34A] font-extrabold animate-pulse">
                                                        Sedang Aktif
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </Layout>
    );
}
