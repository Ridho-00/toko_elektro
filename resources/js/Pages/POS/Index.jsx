import { Head, Link, usePage } from '@inertiajs/react';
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
    const searchInputRef = useRef(null);

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const user = usePage().props.auth.user;
    const isOwner = user.roles && user.roles.includes('owner');

    // Filter products based on search
    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.barcode.includes(searchQuery)
    );

    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Auto-focus search input on mount and after successful transaction
    useEffect(() => {
        if (searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [showReceipt]);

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
                // If it is our main search input, let it type
                if (e.target !== searchInputRef.current) {
                    return;
                }
            }

            // Keyboard shortcut for Checkout (F8)
            if (e.key === 'F8') {
                e.preventDefault();
                const formElement = document.getElementById('checkout-form');
                if (formElement) {
                    formElement.requestSubmit();
                }
                return;
            }

            const currentTime = new Date().getTime();
            const timeDiff = currentTime - lastKeyTimeRef.current;
            lastKeyTimeRef.current = currentTime;

            // Scanner typing is extremely fast (usually < 50ms between keys)
            if (e.key !== 'Enter') {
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
    }, [products, cart, totalAmount, paidAmount]);

    const handleBarcodeScanned = (barcode) => {
        const product = products.find(p => p.barcode === barcode);
        if (product) {
            addToCart(product);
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
            oscillator.stop(context.currentTime + 0.1);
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
        if (e) e.preventDefault();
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
        <div className="min-h-screen bg-[#F5F6F8] font-sans antialiased text-[#1A1D23] flex flex-col h-screen overflow-hidden">
            <Head title="Point of Sales (Kasir)" />

            {/* Top Minimalist Header for POS */}
            <header className="h-16 bg-[#FFFFFF] border-b border-[#E2E5EA] flex justify-between items-center px-6 print:hidden z-10 shrink-0">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setIsSidebarOpen(true)}
                        className="flex items-center gap-3 hover:opacity-85 transition cursor-pointer"
                        title="Buka Navigasi"
                    >
                        <div className="p-1 bg-[#2563EB] rounded-lg">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <span className="font-extrabold text-lg tracking-tight text-[#1A1D23]">TOKO ELEKTRO ⚡</span>
                    </button>
                    <span className="h-4 w-px bg-[#E2E5EA]"></span>
                    <span className="text-sm font-bold text-[#6B7280]">Cabang: <span className="text-[#2563EB]">{branch.name}</span></span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-sm font-extrabold text-[#1A1D23]">{user.name}</p>
                        <p className="text-xs text-[#6B7280] font-semibold capitalize">Kasir Bertugas</p>
                    </div>
                    
                    <Link
                        href={route('attendance.status')}
                        className="py-2 px-3 bg-[#DC2626]/5 hover:bg-[#DC2626]/10 text-[#DC2626] font-bold rounded-lg text-xs transition border border-[#DC2626]/10 cursor-pointer"
                    >
                        Clock Out / Ganti Shift
                    </Link>
                </div>
            </header>

            {/* Screen Content: Flex 1 to fit height without scrolling */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden print:hidden">
                
                {/* LEFT PANEL: 65% width */}
                <main className="lg:w-[65%] flex flex-col overflow-hidden p-6 gap-5">
                    
                    {/* Large Search / Barcode input */}
                    <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#E2E5EA] shadow-sm flex items-center gap-3 shrink-0">
                        <div className="relative flex-1">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-4">
                                <svg className="w-6 h-6 text-[#6B7280]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </span>
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Scan barcode atau ketik nama barang..."
                                className="w-full pl-12 rounded-xl border-2 border-[#E2E5EA] text-[#1A1D23] font-bold text-lg focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB] py-3.5"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="text-xs text-[#16A34A] font-bold bg-[#16A34A]/5 px-3 py-3.5 rounded-xl border border-[#16A34A]/10 flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A] animate-ping"></span>
                            Scanner Siap
                        </div>
                    </div>

                    {/* Catalog/Products list: internal scroll only */}
                    <div className="flex-1 overflow-y-auto pr-1">
                        {filteredProducts.length === 0 ? (
                            <div className="text-center py-24 text-[#6B7280] font-semibold">
                                Barang tidak ditemukan. Silakan masukkan barcode atau kata kunci pencarian lain.
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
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
                                            className={`p-4 bg-white rounded-2xl border text-left flex flex-col justify-between h-44 transition-all duration-150 relative ${
                                                available <= 0
                                                    ? 'opacity-40 cursor-not-allowed border-[#E2E5EA] bg-gray-50'
                                                    : 'border-[#E2E5EA] hover:border-[#2563EB] hover:shadow-md active:scale-95 cursor-pointer'
                                            }`}
                                        >
                                            <div>
                                                <div className="font-extrabold text-[#1A1D23] line-clamp-2 text-base leading-snug">{product.name}</div>
                                                <div className="text-xs text-[#6B7280] font-mono mt-1 font-bold">{product.barcode}</div>
                                            </div>
                                            
                                            <div className="w-full mt-4">
                                                <div className="text-lg font-black text-[#2563EB]">
                                                    Rp {product.price.toLocaleString('id-ID')}
                                                </div>
                                                <div className="flex justify-between items-center mt-2">
                                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase ${
                                                        isLow
                                                            ? 'bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20'
                                                            : 'bg-[#F5F6F8] text-[#6B7280]'
                                                    }`}>
                                                        Stok: {product.stock}
                                                    </span>
                                                    {cartQty > 0 && (
                                                        <span className="bg-[#2563EB] text-white font-extrabold text-xs px-2.5 py-0.5 rounded-full shadow-sm">
                                                            {cartQty}x
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </main>

                {/* RIGHT PANEL: 35% width */}
                <aside className="lg:w-[35%] bg-[#FFFFFF] border-l border-[#E2E5EA] flex flex-col overflow-hidden p-6 gap-6 justify-between">
                    
                    {/* Cart Items List Area */}
                    <div className="flex-1 flex flex-col overflow-hidden">
                        <h2 className="text-xl font-bold text-[#1A1D23] border-b border-[#E2E5EA] pb-3 flex justify-between items-center shrink-0">
                            <span>Keranjang Belanja</span>
                            <span className="text-xs font-bold text-[#6B7280] bg-[#F5F6F8] border border-[#E2E5EA] px-2.5 py-1 rounded-full">
                                {cart.reduce((sum, item) => sum + item.quantity, 0)} Pcs
                            </span>
                        </h2>

                        {/* Contained Scroll shopping list */}
                        <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1">
                            {cart.length === 0 ? (
                                <div className="text-center py-20 text-[#6B7280] font-bold text-sm">
                                    Keranjang masih kosong.<br/>Scan barang sekarang untuk bertransaksi.
                                </div>
                            ) : (
                                cart.map(item => (
                                    <div key={item.id} className="flex justify-between items-center p-3.5 bg-[#F5F6F8] rounded-2xl border border-[#E2E5EA] text-sm hover:border-[#2563EB]/40 transition duration-150">
                                        <div className="flex-1 min-w-0 pr-3">
                                            <div className="font-extrabold text-[#1A1D23] truncate leading-tight">{item.name}</div>
                                            <div className="text-xs text-[#6B7280] font-bold mt-1">Rp {item.price.toLocaleString('id-ID')}</div>
                                        </div>
                                        
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => updateQuantity(item.id, -1)}
                                                className="w-8 h-8 bg-[#FFFFFF] border border-[#E2E5EA] hover:bg-gray-50 text-[#1A1D23] rounded-lg flex items-center justify-center font-black text-lg active:scale-90 cursor-pointer shadow-sm"
                                            >
                                                -
                                            </button>
                                            <span className="font-black text-[#1A1D23] w-6 text-center text-base">{item.quantity}</span>
                                            <button
                                                type="button"
                                                onClick={() => updateQuantity(item.id, 1)}
                                                className="w-8 h-8 bg-[#FFFFFF] border border-[#E2E5EA] hover:bg-gray-50 text-[#1A1D23] rounded-lg flex items-center justify-center font-black text-lg active:scale-90 cursor-pointer shadow-sm"
                                            >
                                                +
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeFromCart(item.id)}
                                                className="text-[#6B7280] hover:text-[#DC2626] ml-2 p-1 rounded-lg hover:bg-[#DC2626]/5 transition duration-150 cursor-pointer"
                                                title="Hapus item"
                                            >
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H8.084a2 2 0 01-2-2L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Summary, Quick Cash & Checkout Button */}
                    <div className="border-t border-[#E2E5EA] pt-4 space-y-5 shrink-0">
                        {/* Huge TOTAL BAYAR */}
                        <div className="text-center bg-[#F5F6F8] p-4 rounded-2xl border border-[#E2E5EA]">
                            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-1">TOTAL BAYAR</span>
                            <div className="text-4xl md:text-5xl font-black text-[#1A1D23] tracking-tight">
                                Rp {totalAmount.toLocaleString('id-ID')}
                            </div>
                        </div>

                        <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4">
                            {/* Paid Amount Input */}
                            <div>
                                <label className="block text-xs font-extrabold text-[#6B7280] uppercase tracking-wider mb-1">
                                    Uang Diterima (Rp)
                                </label>
                                <input
                                    type="number"
                                    required
                                    disabled={cart.length === 0}
                                    placeholder="Ketik jumlah uang pembayaran..."
                                    className="w-full rounded-xl border-2 border-[#E2E5EA] text-[#1A1D23] font-black text-2xl focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB] py-3 text-center"
                                    value={paidAmount}
                                    onChange={e => setPaidAmount(e.target.value)}
                                />
                            </div>

                            {/* Quick Money Grid Tombol */}
                            {totalAmount > 0 && (
                                <div className="grid grid-cols-2 gap-2">
                                    <button type="button" onClick={() => handleQuickCash(50000)} className="py-2.5 bg-[#F5F6F8] hover:bg-[#E2E5EA] text-[#1A1D23] rounded-xl text-sm font-bold border border-[#E2E5EA] cursor-pointer transition">
                                        Rp 50.000
                                    </button>
                                    <button type="button" onClick={() => handleQuickCash(100000)} className="py-2.5 bg-[#F5F6F8] hover:bg-[#E2E5EA] text-[#1A1D23] rounded-xl text-sm font-bold border border-[#E2E5EA] cursor-pointer transition">
                                        Rp 100.000
                                    </button>
                                    <button type="button" onClick={() => handleQuickCash(150000)} className="py-2.5 bg-[#F5F6F8] hover:bg-[#E2E5EA] text-[#1A1D23] rounded-xl text-sm font-bold border border-[#E2E5EA] cursor-pointer transition">
                                        Rp 150.000
                                    </button>
                                    <button type="button" onClick={() => handleQuickCash('pas')} className="py-2.5 bg-[#2563EB]/10 hover:bg-[#2563EB]/25 text-[#2563EB] rounded-xl text-sm font-bold border border-[#2563EB]/20 cursor-pointer transition">
                                        Uang Pas
                                    </button>
                                </div>
                            )}

                            {/* Uang Kembali Box */}
                            <div className="flex justify-between items-center py-3 px-4 bg-[#F5F6F8] rounded-xl border border-[#E2E5EA]">
                                <span className="text-xs font-bold text-[#6B7280]">UANG KEMBALIAN</span>
                                <span className="text-xl font-extrabold text-[#1A1D23]">
                                    Rp {changeAmount.toLocaleString('id-ID')}
                                </span>
                            </div>

                            {error && <div className="text-[#DC2626] text-xs font-bold text-center bg-[#DC2626]/5 py-2 rounded-lg border border-[#DC2626]/10">{error}</div>}

                            {/* Checkout Button: full-width, height >= 64px */}
                            <button
                                type="submit"
                                disabled={processing || cart.length === 0}
                                className="w-full py-4.5 bg-[#2563EB] hover:bg-[#2563EB]/95 disabled:opacity-40 text-white rounded-xl text-lg font-black transition shadow-lg shadow-[#2563EB]/20 cursor-pointer"
                            >
                                {processing ? 'Memproses Transaksi...' : 'PROSES / CETAK STRUK (F8)'}
                            </button>
                        </form>
                    </div>
                </aside>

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
                    <div className="bg-[#FFFFFF] rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-[#E2E5EA] flex flex-col items-center">
                        <div className="text-center mb-4">
                            <div className="w-12 h-12 bg-[#16A34A]/10 text-[#16A34A] rounded-full flex items-center justify-center mx-auto mb-2">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-bold text-[#1A1D23]">Transaksi Sukses!</h3>
                            <p className="text-xs text-[#6B7280] mt-1">Struk sedang dicetak secara otomatis...</p>
                        </div>

                        {/* Struk box */}
                        <div className="w-full bg-[#F5F6F8] p-4 rounded-xl border border-[#E2E5EA] font-mono text-xs text-[#1A1D23] max-h-56 overflow-y-auto mb-4">
                            <div className="text-center font-bold mb-2">{latestTransaction.branch?.name}</div>
                            <div className="border-b border-dashed border-[#E2E5EA] my-1"></div>
                            <div className="space-y-0.5">
                                <p>Inv: {latestTransaction.invoice_number}</p>
                                <p>Kasir: {latestTransaction.user?.name}</p>
                            </div>
                            <div className="border-b border-dashed border-[#E2E5EA] my-1"></div>
                            {latestTransaction.items?.map(item => (
                                <div key={item.id} className="flex justify-between py-0.5">
                                    <span className="truncate max-w-[150px]">{item.product?.name}</span>
                                    <span>{item.quantity} x {Number(item.price).toLocaleString('id-ID')}</span>
                                </div>
                            ))}
                            <div className="border-b border-dashed border-[#E2E5EA] my-1"></div>
                            <div className="flex justify-between font-bold">
                                <span>TOTAL:</span>
                                <span>Rp {Number(latestTransaction.total_amount).toLocaleString('id-ID')}</span>
                            </div>
                        </div>

                        <div className="flex gap-2 w-full">
                            <button
                                onClick={() => window.print()}
                                className="flex-1 py-2.5 bg-[#2563EB] hover:bg-[#2563EB]/90 text-white rounded-xl text-sm font-bold transition shadow cursor-pointer"
                            >
                                Cetak Ulang
                            </button>
                            <button
                                onClick={() => setShowReceipt(false)}
                                className="flex-1 py-2.5 border border-[#E2E5EA] text-[#6B7280] hover:bg-[#F5F6F8] rounded-xl text-sm font-bold transition cursor-pointer"
                            >
                                Selesai
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Sliding Sidebar Drawer */}
            {isSidebarOpen && (
                <div className="fixed inset-0 z-50 flex print:hidden animate-fade-in">
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-[#1A1D23]/40 backdrop-blur-xs transition-opacity duration-200"
                        onClick={() => setIsSidebarOpen(false)}
                    ></div>

                    {/* Drawer Content */}
                    <aside className="w-64 bg-[#FFFFFF] border-r border-[#E2E5EA] flex flex-col relative h-full z-20 shadow-2xl">
                        {/* Header logo & Close button */}
                        <div className="h-16 flex items-center justify-between px-6 border-b border-[#E2E5EA] bg-[#FFFFFF]">
                            <div className="flex items-center gap-3">
                                <div className="p-1 bg-[#2563EB] rounded-lg">
                                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <span className="font-extrabold text-lg tracking-tight text-[#1A1D23]">TOKO ELEKTRO</span>
                            </div>
                            <button
                                onClick={() => setIsSidebarOpen(false)}
                                className="text-[#6B7280] hover:text-[#1A1D23] text-2xl font-bold cursor-pointer"
                                title="Tutup Menu"
                            >
                                &times;
                            </button>
                        </div>

                        {/* Navigation Items */}
                        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto bg-[#FFFFFF]">
                            {isOwner && (
                                <>
                                    <Link
                                        href="/dashboard"
                                        className="flex items-center px-4 py-3 rounded-lg text-base font-semibold text-[#6B7280] hover:bg-[#F5F6F8] hover:text-[#1A1D23] transition duration-150"
                                    >
                                        <svg className="w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                        </svg>
                                        Dashboard
                                    </Link>
                                    <Link
                                        href="/products"
                                        className="flex items-center px-4 py-3 rounded-lg text-base font-semibold text-[#6B7280] hover:bg-[#F5F6F8] hover:text-[#1A1D23] transition duration-150"
                                    >
                                        <svg className="w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m-8-4V14M4 7v10l8 4" />
                                        </svg>
                                        Inventory
                                    </Link>
                                    <Link
                                        href="/stocks"
                                        className="flex items-center px-4 py-3 rounded-lg text-base font-semibold text-[#6B7280] hover:bg-[#F5F6F8] hover:text-[#1A1D23] transition duration-150"
                                    >
                                        <svg className="w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                                        </svg>
                                        Stok Masuk
                                    </Link>
                                </>
                            )}

                            <Link
                                href="/attendance"
                                className="flex items-center px-4 py-3 rounded-lg text-base font-semibold text-[#6B7280] hover:bg-[#F5F6F8] hover:text-[#1A1D23] transition duration-150"
                            >
                                <svg className="w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Status Shift
                            </Link>

                            <Link
                                href="/pos"
                                className="flex items-center px-4 py-3 rounded-lg text-base font-semibold bg-[#2563EB]/10 text-[#2563EB] border-l-4 border-[#2563EB] pl-3 transition duration-150"
                            >
                                <svg className="w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                                POS Kasir
                            </Link>
                        </nav>

                        {/* User info */}
                        <div className="p-4 border-t border-[#E2E5EA] bg-[#FFFFFF] flex flex-col gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-[#2563EB]/10 flex items-center justify-center font-bold text-[#2563EB]">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-[#1A1D23] truncate">{user.name}</p>
                                    <p className="text-xs text-[#6B7280] truncate capitalize">
                                        {isOwner ? 'Owner' : 'Kasir'}
                                    </p>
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
                </div>
            )}
        </div>
    );
}
