import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export default function Index({ branch, products, activeShift }) {
    const [cart, setCart] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [paidAmount, setPaidAmount] = useState('');
    const [changeAmount, setChangeAmount] = useState(0);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [latestTransaction, setLatestTransaction] = useState(null);
    const [showReceipt, setShowReceipt] = useState(false);

    // Barcode listener state
    const barcodeRef = useRef('');
    const lastKeyTimeRef = useRef(0);

    // Filter products based on search
    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.barcode.includes(searchQuery)
    );

    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Calculate change automatically
    useEffect(() => {
        const paidVal = parseFloat(paidAmount) || 0;
        setChangeAmount(Math.max(0, paidVal - totalAmount));
    }, [paidAmount, totalAmount]);

    // Barcode scanner keyboard listener
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Ignore if user is focused on input elements
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
                return;
            }

            const currentTime = new Date().getTime();
            const timeDiff = currentTime - lastKeyTimeRef.current;
            lastKeyTimeRef.current = currentTime;

            // Scanner typing is extremely fast (usually < 35ms between keys)
            if (e.key !== 'Enter') {
                // If it's a number/char and within time constraint, append it
                if (e.key.length === 1) {
                    if (timeDiff < 50 || barcodeRef.current === '') {
                        barcodeRef.current += e.key;
                    } else {
                        // Reset if too slow (regular user typing)
                        barcodeRef.current = e.key;
                    }
                }
            } else {
                // 'Enter' key marks the end of scanner input
                if (barcodeRef.current.length > 3) {
                    const scannedCode = barcodeRef.current;
                    barcodeRef.current = ''; // Reset scanner buffer
                    handleBarcodeScanned(scannedCode);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [products, cart]);

    const handleBarcodeScanned = (barcode) => {
        const product = products.find(p => p.barcode === barcode);
        if (product) {
            addToCart(product);
            // Play a subtle success sound (synthetic beep)
            playBeep();
        } else {
            alert(`Produk dengan barcode ${barcode} tidak ditemukan.`);
        }
    };

    const playBeep = () => {
        try {
            const context = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = context.createOscillator();
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(800, context.currentTime); // 800Hz beep
            oscillator.connect(context.destination);
            oscillator.start();
            oscillator.stop(context.currentTime + 0.1); // beep for 0.1s
        } catch (e) {
            // Ignore audio context errors
        }
    };

    const addToCart = (product) => {
        if (product.stock <= 0) {
            alert('Stok barang habis!');
            return;
        }

        setCart(prevCart => {
            const existing = prevCart.find(item => item.id === product.id);
            if (existing) {
                if (existing.quantity >= product.stock) {
                    alert('Tidak bisa menambah, stok habis!');
                    return prevCart;
                }
                return prevCart.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prevCart, { ...product, quantity: 1 }];
        });
    };

    const updateQuantity = (productId, amount) => {
        const product = products.find(p => p.id === productId);
        setCart(prevCart => {
            return prevCart.map(item => {
                if (item.id === productId) {
                    const newQty = item.quantity + amount;
                    if (newQty <= 0) return null;
                    if (newQty > product.stock) {
                        alert('Jumlah melebihi stok tersedia!');
                        return item;
                    }
                    return { ...item, quantity: newQty };
                }
                return item;
            }).filter(Boolean);
        });
    };

    const removeFromCart = (productId) => {
        setCart(prevCart => prevCart.filter(item => item.id !== productId));
    };

    const handleQuickCash = (amount) => {
        if (amount === 'pas') {
            setPaidAmount(totalAmount.toString());
        } else {
            setPaidAmount(amount.toString());
        }
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        if (cart.length === 0) return;

        const paidVal = parseFloat(paidAmount) || 0;
        if (paidVal < totalAmount) {
            setError('Jumlah uang pembayaran kurang.');
            return;
        }

        setProcessing(true);
        setError(null);

        try {
            const response = await axios.post(route('pos.checkout'), {
                items: cart.map(item => ({ id: item.id, quantity: item.quantity })),
                paid_amount: paidVal
            });

            if (response.data.success) {
                setLatestTransaction(response.data.transaction);
                setSuccess(true);
                setCart([]);
                setPaidAmount('');
                setShowReceipt(true);

                // Auto trigger silent printing
                setTimeout(() => {
                    window.print();
                }, 500);
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Terjadi kesalahan saat transaksi.');
        } finally {
            setProcessing(false);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center w-full">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Point of Sales (Kasir)</h2>
                    <div className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                        Cabang: <span className="text-indigo-600 dark:text-indigo-400">{branch.name}</span>
                    </div>
                </div>
            }
        >
            <Head title="Kasir POS" />

            <div className="py-6 print:hidden">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* LEFT PANEL: Catalog and Barcode Input */}
                        <div className="lg:col-span-2 space-y-4">
                            
                            {/* Search and Barcode Scanner Mock input */}
                            <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow border border-gray-100 dark:border-gray-700 flex gap-3 items-center">
                                <div className="relative flex-1">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-gray-400">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.602 10.602z" />
                                        </svg>
                                    </span>
                                    <input
                                        type="text"
                                        placeholder="Cari barang secara manual..."
                                        className="w-full rounded-xl border-gray-300 dark:border-gray-700 dark:bg-gray-900 text-gray-800 dark:text-gray-200 pl-10 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <div className="text-xs text-gray-400 dark:text-gray-500 font-semibold bg-gray-50 dark:bg-gray-900 px-3 py-2 rounded-lg border border-gray-150 dark:border-gray-800 flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                    Barcode Scanner Aktif (Cukup Scan)
                                </div>
                            </div>

                            {/* Product List Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-[65vh] overflow-y-auto pr-2">
                                {filteredProducts.map(product => {
                                    const inCart = cart.find(item => item.id === product.id);
                                    const cartQty = inCart ? inCart.quantity : 0;
                                    const available = product.stock - cartQty;
                                    const isLow = product.stock <= product.min_stock;

                                    return (
                                        <button
                                            key={product.id}
                                            disabled={available <= 0}
                                            onClick={() => addToCart(product)}
                                            className={`p-4 bg-white dark:bg-gray-800 rounded-2xl border text-left flex flex-col justify-between h-40 transition-all ${
                                                available <= 0
                                                    ? 'opacity-50 cursor-not-allowed border-gray-200 dark:border-gray-900 bg-gray-50/50 dark:bg-gray-800/50'
                                                    : 'border-gray-100 dark:border-gray-700 hover:border-indigo-550 dark:hover:border-indigo-500 hover:shadow-md active:scale-95'
                                            }`}
                                        >
                                            <div>
                                                <div className="font-bold text-gray-900 dark:text-white line-clamp-2 text-sm leading-tight">{product.name}</div>
                                                <div className="text-xs text-gray-400 font-mono mt-0.5">{product.barcode}</div>
                                            </div>
                                            <div className="mt-4 w-full">
                                                <div className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                                                    Rp {product.price.toLocaleString('id-ID')}
                                                </div>
                                                <div className="flex justify-between items-center mt-1 text-[10px]">
                                                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase ${
                                                        isLow
                                                            ? 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-300'
                                                            : 'bg-gray-100 text-gray-500 dark:bg-gray-900 dark:text-gray-400'
                                                    }`}>
                                                        Stok: {product.stock}
                                                    </span>
                                                    {cartQty > 0 && (
                                                        <span className="bg-indigo-600 text-white font-bold px-2 py-0.5 rounded-full">
                                                            {cartQty} di keranjang
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                        </div>

                        {/* RIGHT PANEL: Cart & Checkout */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow border border-gray-100 dark:border-gray-700 flex flex-col justify-between min-h-[75vh]">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex justify-between items-center border-b border-gray-100 dark:border-gray-750 pb-2">
                                    <span>Keranjang Belanja</span>
                                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-900 px-2 py-1 rounded">
                                        {cart.length} Item
                                    </span>
                                </h3>

                                {/* Cart Items */}
                                <div className="space-y-3 max-h-[35vh] overflow-y-auto pr-2 mb-4">
                                    {cart.length === 0 ? (
                                        <div className="text-center py-12 text-gray-400 text-sm">
                                            Keranjang kosong. Scan barcode atau cari barang untuk memasukkan ke keranjang.
                                        </div>
                                    ) : (
                                        cart.map(item => (
                                            <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-800 text-sm">
                                                <div className="flex-1 min-w-0 pr-2">
                                                    <div className="font-semibold text-gray-800 dark:text-gray-200 truncate">{item.name}</div>
                                                    <div className="text-xs text-gray-500 mt-0.5">Rp {item.price.toLocaleString('id-ID')}</div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQuantity(item.id, -1)}
                                                        className="w-8 h-8 bg-white border border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-white rounded-lg flex items-center justify-center font-bold active:scale-90"
                                                    >
                                                        -
                                                    </button>
                                                    <span className="font-bold text-gray-950 dark:text-white w-5 text-center">{item.quantity}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQuantity(item.id, 1)}
                                                        className="w-8 h-8 bg-white border border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-white rounded-lg flex items-center justify-center font-bold active:scale-90"
                                                    >
                                                        +
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFromCart(item.id)}
                                                        className="text-red-500 hover:text-red-700 ml-1 active:scale-90"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* Summary & Payment */}
                            <div className="border-t border-gray-155 dark:border-gray-700 pt-4 space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-500 dark:text-gray-400">Total Belanja</span>
                                    <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                                        Rp {totalAmount.toLocaleString('id-ID')}
                                    </span>
                                </div>

                                <form onSubmit={handleCheckout} className="space-y-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
                                            Jumlah Uang Diterima (Rp)
                                        </label>
                                        <input
                                            type="number"
                                            required
                                            disabled={cart.length === 0}
                                            className="w-full rounded-xl border-gray-300 dark:border-gray-700 dark:bg-gray-900 text-gray-950 dark:text-white font-bold text-lg focus:ring-indigo-500 focus:border-indigo-500 py-2 text-center"
                                            value={paidAmount}
                                            onChange={e => setPaidAmount(e.target.value)}
                                        />
                                    </div>

                                    {/* Quick Cash Buttons */}
                                    {cart.length > 0 && (
                                        <div className="grid grid-cols-4 gap-2">
                                            <button type="button" onClick={() => handleQuickCash('pas')} className="py-1.5 px-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-900 dark:hover:bg-gray-950 text-gray-800 dark:text-white rounded-lg text-xs font-semibold">
                                                Uang Pas
                                            </button>
                                            <button type="button" onClick={() => handleQuickCash(50000)} className="py-1.5 px-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-900 dark:hover:bg-gray-950 text-gray-800 dark:text-white rounded-lg text-xs font-semibold">
                                                50.000
                                              </button>
                                            <button type="button" onClick={() => handleQuickCash(100000)} className="py-1.5 px-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-900 dark:hover:bg-gray-950 text-gray-800 dark:text-white rounded-lg text-xs font-semibold">
                                                100.000
                                            </button>
                                            <button type="button" onClick={() => handleQuickCash(200000)} className="py-1.5 px-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-900 dark:hover:bg-gray-950 text-gray-800 dark:text-white rounded-lg text-xs font-semibold">
                                                200.000
                                            </button>
                                        </div>
                                    )}

                                    <div className="flex justify-between items-center py-2 px-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
                                        <span className="text-xs text-gray-500 dark:text-gray-400">Uang Kembali</span>
                                        <span className="text-lg font-bold text-gray-900 dark:text-white">
                                            Rp {changeAmount.toLocaleString('id-ID')}
                                        </span>
                                    </div>

                                    {error && <div className="text-red-500 text-xs font-semibold text-center">{error}</div>}

                                    <button
                                        type="submit"
                                        disabled={processing || cart.length === 0}
                                        className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-lg font-extrabold transition shadow-lg shadow-indigo-500/20"
                                    >
                                        {processing ? 'Memproses...' : 'BAYAR / CHECKOUT (F8)'}
                                    </button>
                                </form>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* PRINT ONLY: Receipt Template for thermal printer */}
            {latestTransaction && (
                <div className="hidden print:block print-receipt-wrapper font-mono text-black p-4 max-w-[80mm] mx-auto bg-white text-xs leading-tight">
                    <div className="text-center mb-4">
                        <h2 className="text-sm font-bold">{latestTransaction.branch?.name || 'TOKO ELEKTRONIK'}</h2>
                        <p>{latestTransaction.branch?.address || 'Alamat Cabang'}</p>
                        <p className="border-b border-dashed border-black my-2"></p>
                    </div>
                    <div className="space-y-1">
                        <p>No. Inv: {latestTransaction.invoice_number}</p>
                        <p>Tanggal: {new Date(latestTransaction.created_at).toLocaleString('id-ID')}</p>
                        <p>Kasir: {latestTransaction.user?.name}</p>
                        <p className="border-b border-dashed border-black my-2"></p>
                    </div>
                    <table className="w-full text-left">
                        <thead>
                            <tr>
                                <th className="font-semibold py-1">Item</th>
                                <th className="font-semibold py-1 text-center">Qty</th>
                                <th className="font-semibold py-1 text-right">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {latestTransaction.items?.map(item => (
                                <tr key={item.id}>
                                    <td className="py-1">
                                        <div>{item.product?.name}</div>
                                        <div className="text-[10px]">@{Number(item.price).toLocaleString('id-ID')}</div>
                                    </td>
                                    <td className="py-1 text-center">{item.quantity}</td>
                                    <td className="py-1 text-right">Rp {Number(item.subtotal).toLocaleString('id-ID')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className="space-y-1 mt-4">
                        <p className="border-b border-dashed border-black my-2"></p>
                        <div className="flex justify-between">
                            <span>TOTAL:</span>
                            <span className="font-bold">Rp {Number(latestTransaction.total_amount).toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>BAYAR:</span>
                            <span>Rp {Number(latestTransaction.paid_amount).toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>KEMBALI:</span>
                            <span>Rp {Number(latestTransaction.change_amount).toLocaleString('id-ID')}</span>
                        </div>
                        <p className="border-b border-dashed border-black my-2"></p>
                    </div>
                    <div className="text-center mt-6">
                        <p>Terima Kasih Atas Kunjungan Anda</p>
                        <p>Barang yang sudah dibeli tidak dapat ditukar/dikembalikan</p>
                    </div>
                </div>
            )}

            {/* Receipt Modal (Popup preview after checkout) */}
            {showReceipt && latestTransaction && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 print:hidden">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-150 flex flex-col items-center">
                        <div className="text-center mb-4">
                            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">Transaksi Sukses!</h3>
                            <p className="text-xs text-gray-500 mt-1">Struk sedang dicetak secara otomatis...</p>
                        </div>

                        {/* Struk box */}
                        <div className="w-full bg-gray-50 p-4 rounded-xl border border-gray-100 font-mono text-xs text-gray-800 max-h-56 overflow-y-auto mb-4">
                            <div className="text-center font-bold mb-2">{latestTransaction.branch?.name}</div>
                            <div className="border-b border-dashed border-gray-300 my-1"></div>
                            <div className="space-y-0.5">
                                <p>Inv: {latestTransaction.invoice_number}</p>
                                <p>Kasir: {latestTransaction.user?.name}</p>
                            </div>
                            <div className="border-b border-dashed border-gray-300 my-1"></div>
                            {latestTransaction.items?.map(item => (
                                <div key={item.id} className="flex justify-between py-0.5">
                                    <span className="truncate max-w-[150px]">{item.product?.name}</span>
                                    <span>{item.quantity} x {Number(item.price).toLocaleString('id-ID')}</span>
                                </div>
                            ))}
                            <div className="border-b border-dashed border-gray-300 my-1"></div>
                            <div className="flex justify-between font-bold">
                                <span>TOTAL:</span>
                                <span>Rp {Number(latestTransaction.total_amount).toLocaleString('id-ID')}</span>
                            </div>
                        </div>

                        <div className="flex gap-2 w-full">
                            <button
                                onClick={() => window.print()}
                                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition"
                            >
                                Cetak Ulang Struk
                            </button>
                            <button
                                onClick={() => setShowReceipt(false)}
                                className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold transition"
                            >
                                Transaksi Baru
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
