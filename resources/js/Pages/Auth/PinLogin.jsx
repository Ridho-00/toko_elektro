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

            <div className="w-full max-w-sm mx-auto p-4 bg-[#FFFFFF]">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-extrabold text-[#1A1D23]">SIM Toko Elektronik</h1>
                    <p className="text-sm text-[#6B7280] mt-1 font-semibold">Pilih Cabang & Masukkan PIN Anda</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Branch Selection */}
                    <div>
                        <label className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-2 text-center">
                            Cabang Bertugas
                        </label>
                        <select
                            className="w-full rounded-xl border-[#E2E5EA] text-[#1A1D23] focus:ring-[#2563EB] focus:border-[#2563EB] text-center font-bold text-lg cursor-pointer"
                            value={data.branch_id}
                            onChange={e => setData('branch_id', e.target.value)}
                        >
                            {branches.map(b => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </select>
                        {errors.branch_id && <p className="text-[#DC2626] text-xs text-center mt-1 font-bold">{errors.branch_id}</p>}
                    </div>

                    {/* PIN Display */}
                    <div className="relative">
                        <div className="flex justify-center gap-3 py-4">
                            {[...Array(6)].map((_, i) => (
                                <div
                                    key={i}
                                    className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                                        i < pinDisplay.length
                                            ? 'bg-[#2563EB] border-[#2563EB] text-white scale-110 shadow-lg shadow-[#2563EB]/30'
                                            : 'border-[#E2E5EA] bg-transparent'
                                    }`}
                                >
                                    {i < pinDisplay.length && (
                                        <div className="w-2.5 h-2.5 rounded-full bg-white"></div>
                                    )}
                                </div>
                            ))}
                        </div>
                        {errors.pin && <p className="text-[#DC2626] text-sm text-center mt-1 font-bold">{errors.pin}</p>}
                    </div>

                    {/* Custom Touch Keypad */}
                    <div className="grid grid-cols-3 gap-3 max-w-[280px] mx-auto pt-2">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                            <button
                                key={num}
                                type="button"
                                onClick={() => handleKeypadPress(num.toString())}
                                className="h-16 rounded-2xl bg-[#F5F6F8] hover:bg-[#E2E5EA] active:scale-95 text-[#1A1D23] text-2xl font-bold transition flex items-center justify-center shadow-sm cursor-pointer"
                            >
                                {num}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={handleClear}
                            className="h-16 rounded-2xl bg-[#DC2626]/5 hover:bg-[#DC2626]/10 active:scale-95 text-[#DC2626] text-sm font-bold transition flex items-center justify-center shadow-sm cursor-pointer"
                        >
                            CLEAR
                        </button>
                        <button
                            type="button"
                            onClick={() => handleKeypadPress('0')}
                            className="h-16 rounded-2xl bg-[#F5F6F8] hover:bg-[#E2E5EA] active:scale-95 text-[#1A1D23] text-2xl font-bold transition flex items-center justify-center shadow-sm cursor-pointer"
                        >
                            0
                        </button>
                        <button
                            type="button"
                            onClick={handleBackspace}
                            className="h-16 rounded-2xl bg-[#F5F6F8] hover:bg-[#E2E5EA] active:scale-95 text-[#1A1D23] text-xl font-bold transition flex items-center justify-center shadow-sm cursor-pointer"
                        >
                            <svg className="w-6 h-6 text-[#1A1D23]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75L14.25 12m0 0l2.25 2.25M14.25 12l2.25-2.25M14.25 12L12 14.25m-2.58 4.92l-6.375-6.375a1.125 1.125 0 010-1.59L9.42 4.83c.211-.211.498-.33.796-.33H19.5a2.25 2.25 0 012.25 2.25v10.5a2.25 2.25 0 01-2.25 2.25h-9.284c-.298 0-.585-.119-.796-.33z" />
                            </svg>
                        </button>
                    </div>

                    {processing && (
                        <div className="text-center text-xs text-[#6B7280] animate-pulse mt-2 font-semibold">
                            Memverifikasi PIN...
                        </div>
                    )}
                </form>
            </div>
        </GuestLayout>
    );
}
