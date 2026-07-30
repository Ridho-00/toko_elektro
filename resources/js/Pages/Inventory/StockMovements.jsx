import OwnerLayout from '@/Layouts/OwnerLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function StockMovements({ movements, branches, products, suppliers, filters }) {
    const [selectedBranch, setSelectedBranch] = useState(filters.branch_id || '');
    const [selectedProduct, setSelectedProduct] = useState(filters.product_id || '');
    const [isEntryOpen, setIsEntryOpen] = useState(false);

    const { data, setData, post, errors, reset, processing } = useForm({
        branch_id: '',
        product_id: '',
        supplier_id: '',
        quantity: 1,
        notes: ''
    });

    const handleFilter = () => {
        router.get(route('stocks.index'), {
            branch_id: selectedBranch,
            product_id: selectedProduct
        }, {
            preserveState: true,
            replace: true
        });
    };

    const submitEntry = (e) => {
        e.preventDefault();
        post(route('stocks.entry'), {
            onSuccess: () => {
                setIsEntryOpen(false);
                reset();
            }
        });
    };

    return (
        <OwnerLayout>
            <Head title="Stok Masuk / Supplier" />

            <div className="space-y-6">
                {/* Header Title & Actions */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E5EA] pb-5">
                    <div>
                        <h1 className="text-3xl font-extrabold text-[#1A1D23]">Stok Masuk & Riwayat Mutasi</h1>
                        <p className="text-sm text-[#6B7280] mt-1">Pantau riwayat mutasi stok cabang dan catat barang masuk dari supplier.</p>
                    </div>

                    <button
                        onClick={() => setIsEntryOpen(true)}
                        className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#2563EB]/90 text-white rounded-lg text-sm font-bold shadow transition flex items-center gap-1.5 cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        Pencatatan Barang Masuk
                    </button>
                </div>

                {/* Filters Row */}
                <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E5EA] shadow-sm flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex-1 flex flex-wrap items-center gap-3">
                        <select
                            className="rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB] cursor-pointer font-semibold py-2 px-3 shadow-sm"
                            value={selectedBranch}
                            onChange={e => {
                                setSelectedBranch(e.target.value);
                                // Trigger filter immediately
                                router.get(route('stocks.index'), {
                                    branch_id: e.target.value,
                                    product_id: selectedProduct
                                }, { preserveState: true, replace: true });
                            }}
                        >
                            <option value="">Semua Cabang</option>
                            {branches.map(b => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </select>

                        <select
                            className="rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB] cursor-pointer font-semibold py-2 px-3 shadow-sm max-w-xs"
                            value={selectedProduct}
                            onChange={e => {
                                setSelectedProduct(e.target.value);
                                // Trigger filter immediately
                                router.get(route('stocks.index'), {
                                    branch_id: selectedBranch,
                                    product_id: e.target.value
                                }, { preserveState: true, replace: true });
                            }}
                        >
                            <option value="">Semua Produk</option>
                            {products.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>

                        <button
                            onClick={handleFilter}
                            className="px-4 py-2 bg-[#F5F6F8] hover:bg-[#E2E5EA] text-[#1A1D23] rounded-lg text-sm font-bold transition shadow-sm border border-[#E2E5EA] cursor-pointer"
                        >
                            Saring Data
                        </button>
                    </div>
                </div>

                {/* Table Data (Spreadsheet Style) */}
                <div className="bg-[#FFFFFF] rounded-2xl border border-[#E2E5EA] shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm text-[#6B7280]">
                            <thead className="bg-[#F5F6F8] text-xs uppercase text-[#1A1D23] font-extrabold border-b border-[#E2E5EA]">
                                <tr>
                                    <th scope="col" className="px-6 py-4">Waktu</th>
                                    <th scope="col" className="px-6 py-4">Cabang</th>
                                    <th scope="col" className="px-6 py-4">Produk</th>
                                    <th scope="col" className="px-6 py-4">Supplier</th>
                                    <th scope="col" className="px-6 py-4">Tipe Mutasi</th>
                                    <th scope="col" className="px-6 py-4">Jumlah</th>
                                    <th scope="col" className="px-6 py-4">Keterangan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E5EA]">
                                {movements.data.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-12 text-center text-[#6B7280] font-semibold">
                                            Belum ada riwayat pencatatan mutasi stok.
                                        </td>
                                    </tr>
                                ) : (
                                    movements.data.map(m => (
                                        <tr key={m.id} className="hover:bg-[#F5F6F8]/40 transition-colors odd:bg-[#FFFFFF] even:bg-[#F5F6F8]/20">
                                            <td className="px-6 py-4 font-mono text-xs font-bold text-[#1A1D23]">
                                                {new Date(m.created_at).toLocaleString('id-ID')}
                                            </td>
                                            <td className="px-6 py-4 font-bold text-[#1A1D23]">{m.branch?.name}</td>
                                            <td className="px-6 py-4">
                                                <div className="text-[#1A1D23] font-bold">{m.product?.name}</div>
                                                <div className="text-xs text-[#6B7280] font-mono mt-0.5">{m.product?.barcode}</div>
                                            </td>
                                            <td className="px-6 py-4 text-[#1A1D23] font-semibold">{m.supplier?.name || '-'}</td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                                                    m.type === 'in'
                                                        ? 'bg-[#16A34A] text-white'
                                                        : 'bg-[#DC2626] text-white'
                                                }`}>
                                                    {m.type === 'in' ? '🟢 Barang Masuk' : '🔴 Barang Keluar'}
                                                </span>
                                            </td>
                                            <td className={`px-6 py-4 font-black text-base ${m.type === 'in' ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                                                {m.type === 'in' ? '+' : '-'}{m.quantity}
                                            </td>
                                            <td className="px-6 py-4 text-xs text-[#6B7280] font-medium leading-relaxed">{m.notes}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {movements.links && movements.links.length > 3 && (
                        <div className="flex items-center justify-between border-t border-[#E2E5EA] px-6 py-4 bg-[#F5F6F8]/50">
                            <div className="text-sm text-[#6B7280]">
                                Menampilkan <span className="font-bold text-[#1A1D23]">{movements.from || 0}</span> sampai <span className="font-bold text-[#1A1D23]">{movements.to || 0}</span> dari <span className="font-bold text-[#1A1D23]">{movements.total}</span> data
                            </div>
                            <div className="flex gap-1">
                                {movements.links.map((link, i) => (
                                    <button
                                        key={i}
                                        disabled={!link.url}
                                        onClick={() => router.get(link.url, { branch_id: selectedBranch, product_id: selectedProduct }, { preserveState: true })}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                                            link.active
                                                ? 'bg-[#2563EB] text-white shadow-sm'
                                                : link.url
                                                ? 'text-[#6B7280] hover:bg-[#F5F6F8] hover:text-[#1A1D23]'
                                                : 'text-gray-300 cursor-not-allowed'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Stock Entry */}
            {isEntryOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E2E5EA]">
                        <div className="flex justify-between items-center mb-5 border-b border-[#E2E5EA] pb-3">
                            <h3 className="text-xl font-bold text-[#1A1D23]">Catat Barang Masuk (Supplier)</h3>
                            <button onClick={() => setIsEntryOpen(false)} className="text-[#6B7280] hover:text-[#1A1D23] text-2xl font-bold cursor-pointer">&times;</button>
                        </div>
                        <form onSubmit={submitEntry} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-[#1A1D23] mb-1">Pilih Cabang</label>
                                <select
                                    required
                                    className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB] cursor-pointer"
                                    value={data.branch_id}
                                    onChange={e => setData('branch_id', e.target.value)}
                                >
                                    <option value="">Pilih Cabang</option>
                                    {branches.map(b => (
                                        <option key={b.id} value={b.id}>{b.name}</option>
                                    ))}
                                </select>
                                {errors.branch_id && <div className="text-red-500 text-xs mt-1">{errors.branch_id}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-[#1A1D23] mb-1">Pilih Barang</label>
                                <select
                                    required
                                    className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB] cursor-pointer"
                                    value={data.product_id}
                                    onChange={e => setData('product_id', e.target.value)}
                                >
                                    <option value="">Pilih Barang</option>
                                    {products.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.barcode})</option>
                                    ))}
                                </select>
                                {errors.product_id && <div className="text-red-500 text-xs mt-1">{errors.product_id}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-[#1A1D23] mb-1">Pilih Supplier</label>
                                <select
                                    required
                                    className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB] cursor-pointer"
                                    value={data.supplier_id}
                                    onChange={e => setData('supplier_id', e.target.value)}
                                >
                                    <option value="">Pilih Supplier</option>
                                    {suppliers.map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                                {errors.supplier_id && <div className="text-red-500 text-xs mt-1">{errors.supplier_id}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-[#1A1D23] mb-1">Jumlah (Qty)</label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB]"
                                    value={data.quantity}
                                    onChange={e => setData('quantity', parseInt(e.target.value) || 1)}
                                />
                                {errors.quantity && <div className="text-red-500 text-xs mt-1">{errors.quantity}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-[#1A1D23] mb-1">Keterangan / Notes</label>
                                <textarea
                                    className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB]"
                                    rows="2"
                                    placeholder="Contoh: Pengiriman barang masuk batch 1..."
                                    value={data.notes}
                                    onChange={e => setData('notes', e.target.value)}
                                />
                                {errors.notes && <div className="text-red-500 text-xs mt-1">{errors.notes}</div>}
                            </div>

                            <div className="flex justify-end gap-2 border-t border-[#E2E5EA] pt-4">
                                <button type="button" onClick={() => setIsEntryOpen(false)} className="px-4 py-2 border border-[#E2E5EA] text-[#6B7280] hover:bg-[#F5F6F8] rounded-lg text-sm font-bold transition cursor-pointer">Batal</button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-[#2563EB] hover:bg-[#2563EB]/90 text-white rounded-lg text-sm font-bold transition cursor-pointer">Catat Masuk</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </OwnerLayout>
    );
}
