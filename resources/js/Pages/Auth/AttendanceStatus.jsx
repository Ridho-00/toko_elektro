import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function AttendanceStatus({ activeShift, branch, shiftsHistory }) {
    const { post: clockIn, processing: clockingIn } = useForm();
    const { post: clockOut, processing: clockingOut } = useForm();

    const handleClockIn = (e) => {
        e.preventDefault();
        clockIn(route('attendance.clock-in'));
    };

    const handleClockOut = (e) => {
        e.preventDefault();
        clockOut(route('attendance.clock-out'));
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Status Absensi Staf</h2>}
        >
            <Head title="Status Absensi" />

            <div className="py-12">
                <div className="mx-auto max-w-lg sm:px-6 lg:px-8">
                    
                    {/* Status Card */}
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-xl rounded-2xl border border-gray-100 dark:border-gray-700 p-6 text-center">
                        <div className="mb-4">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                                activeShift
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900'
                                    : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/20 dark:text-red-300 dark:border-red-900'
                            }`}>
                                <span className={`h-2 w-2 rounded-full ${activeShift ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
                                {activeShift ? 'Aktif Bertugas' : 'Belum Mulai Shift'}
                            </span>
                        </div>

                        <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                            {branch.name}
                        </h3>
                        <p className="text-xs text-gray-400 font-mono mt-1">{branch.address}</p>

                        <div className="my-8 flex justify-center">
                            {activeShift ? (
                                <form onSubmit={handleClockOut} className="w-full">
                                    <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl text-sm text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-gray-800">
                                        <p>Clock-in sejak:</p>
                                        <p className="font-bold text-gray-800 dark:text-white mt-1">
                                            {new Date(activeShift.clock_in).toLocaleString('id-ID')}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <Link
                                            href={route('dashboard')}
                                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-base font-bold transition shadow-lg shadow-indigo-500/20 inline-block"
                                        >
                                            Masuk ke Aplikasi
                                        </Link>
                                        <button
                                            type="submit"
                                            disabled={clockingOut}
                                            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-base font-bold transition shadow-lg shadow-red-500/20"
                                        >
                                            Clock Out & Keluar
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <form onSubmit={handleClockIn} className="w-full">
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                        Silakan lakukan Clock-in untuk mulai bertugas hari ini dan mengakses kasir.
                                    </p>
                                    <button
                                        type="submit"
                                        disabled={clockingIn}
                                        className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-lg font-bold transition shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12.75 15l3-3m0 0l-3-3m3 3h-7.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        CLOCK IN SHIFT
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* Shift History */}
                    <div className="mt-6 bg-white dark:bg-gray-800 shadow-xl rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                        <h4 className="font-bold text-sm text-gray-800 dark:text-gray-200 mb-4 border-b border-gray-100 dark:border-gray-700 pb-2">
                            Riwayat Shift Anda
                        </h4>
                        <div className="space-y-3">
                            {shiftsHistory.length === 0 ? (
                                <p className="text-xs text-gray-400 text-center py-4">Belum ada riwayat shift.</p>
                            ) : (
                                shiftsHistory.map(s => {
                                    return (
                                        <div key={s.id} className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
                                            <div>
                                                <p className="font-semibold text-gray-700 dark:text-gray-300">{s.branch?.name}</p>
                                                <p className="text-gray-400 mt-0.5">
                                                    Masuk: {new Date(s.clock_in).toLocaleString('id-ID')}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                {s.clock_out ? (
                                                    <span className="text-gray-500 font-semibold">
                                                        Selesai: {new Date(s.clock_out).toLocaleTimeString('id-ID')}
                                                    </span>
                                                ) : (
                                                    <span className="text-emerald-600 dark:text-emerald-400 font-bold animate-pulse">
                                                        Aktif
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
        </AuthenticatedLayout>
    );
}
