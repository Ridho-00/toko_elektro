import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function PinLogin({ branches }) {
    const [pinDisplay, setPinDisplay] = useState('');
    const { data, setData, post, processing, errors, reset } = useForm({
        branch_id: '',
        pin: ''
    });

    useEffect(() => {
        // Set default branch to first branch if available
        if (branches && branches.length > 0 && !data.branch_id) {
            setData('branch_id', branches[0].id.toString());
        }
    }, [branches]);

    const handleKeypadPress = (val) => {
        if (pinDisplay.length < 6) {
            const newPin = pinDisplay + val;
            setPinDisplay(newPin);
            setData('pin', newPin);
        }
    };

    const handleClear = () => {
        setPinDisplay('');
        setData('pin', '');
    };

    const handleBackspace = () => {
        const newPin = pinDisplay.slice(0, -1);
        setPinDisplay(newPin);
        setData('pin', newPin);
    };

    const handleSubmit = (e) => {
        if (e) e.preventDefault();
        if (data.pin.length === 6) {
            post(route('attendance.login'), {
                onError: () => {
                    handleClear();
                }
            });
        }
    };

    // Auto submit when PIN reaches 6 digits
    useEffect(() => {
        if (data.pin.length === 6) {
            handleSubmit();
        }
    }, [data.pin]);

    return (
        <GuestLayout>
            <Head title="Kasir Lockscreen" />

            <div className="w-full max-w-sm mx-auto p-4">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">SIM Toko Elektronik</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Pilih Cabang & Masukkan PIN Anda</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Branch Selection */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 text-center">
                            Cabang Bertugas
                        </label>
                        <select
                            className="w-full rounded-xl border-gray-300 dark:border-gray-700 dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 text-center font-semibold text-lg"
                            value={data.branch_id}
                            onChange={e => setData('branch_id', e.target.value)}
                        >
                            {branches.map(b => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </select>
                        {errors.branch_id && <p className="text-red-500 text-xs text-center mt-1">{errors.branch_id}</p>}
                    </div>

                    {/* PIN Display */}
                    <div className="relative">
                        <div className="flex justify-center gap-3 py-4">
                            {[...Array(6)].map((_, i) => (
                                <div
                                    key={i}
                                    className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                                        i < pinDisplay.length
                                            ? 'bg-indigo-600 border-indigo-600 text-white dark:bg-indigo-500 dark:border-indigo-500 scale-110 shadow-lg shadow-indigo-500/35'
                                            : 'border-gray-300 dark:border-gray-700 bg-transparent'
                                    }`}
                                >
                                    {i < pinDisplay.length && (
                                        <div className="w-2.5 h-2.5 rounded-full bg-white"></div>
                                    )}
                                </div>
                            ))}
                        </div>
                        {errors.pin && <p className="text-red-500 text-sm text-center mt-1 font-semibold">{errors.pin}</p>}
                    </div>

                    {/* Custom Touch Keypad */}
                    <div className="grid grid-cols-3 gap-3 max-w-[280px] mx-auto pt-2">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                            <button
                                key={num}
                                type="button"
                                onClick={() => handleKeypadPress(num.toString())}
                                className="h-16 rounded-2xl bg-gray-100 hover:bg-gray-200 active:scale-95 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-100 text-2xl font-bold transition flex items-center justify-center shadow-sm"
                            >
                                {num}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={handleClear}
                            className="h-16 rounded-2xl bg-red-50 hover:bg-red-100 active:scale-95 dark:bg-red-950/20 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-bold transition flex items-center justify-center shadow-sm"
                        >
                            CLEAR
                        </button>
                        <button
                            type="button"
                            onClick={() => handleKeypadPress('0')}
                            className="h-16 rounded-2xl bg-gray-100 hover:bg-gray-200 active:scale-95 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-100 text-2xl font-bold transition flex items-center justify-center shadow-sm"
                        >
                            0
                        </button>
                        <button
                            type="button"
                            onClick={handleBackspace}
                            className="h-16 rounded-2xl bg-gray-100 hover:bg-gray-200 active:scale-95 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-100 text-xl font-bold transition flex items-center justify-center shadow-sm"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75L14.25 12m0 0l2.25 2.25M14.25 12l2.25-2.25M14.25 12L12 14.25m-2.58 4.92l-6.375-6.375a1.125 1.125 0 010-1.59L9.42 4.83c.211-.211.498-.33.796-.33H19.5a2.25 2.25 0 012.25 2.25v10.5a2.25 2.25 0 01-2.25 2.25h-9.284c-.298 0-.585-.119-.796-.33z" />
                            </svg>
                        </button>
                    </div>

                    {processing && (
                        <div className="text-center text-xs text-gray-400 animate-pulse mt-2">
                            Memverifikasi PIN...
                        </div>
                    )}
                </form>
            </div>
        </GuestLayout>
    );
}
