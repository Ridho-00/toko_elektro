import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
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
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Riwayat Stok & Barang Masuk</h2>}
        >
            <Head title="Stok Masuk / Supplier" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    
                    {/* Filters and Actions */}
                    <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex flex-wrap gap-3 items-center bg-white dark:bg-gray-800 p-4 rounded-xl shadow border border-gray-100 dark:border-gray-700 flex-1">
                            <select
                                className="rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                value={selectedBranch}
                                onChange={e => setSelectedBranch(e.target.value)}
                            >
                                <option value="">Semua Cabang</option>
                                {branches.map(b => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>

                            <select
                                className="rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 text-sm max-w-xs"
                                value={selectedProduct}
                                onChange={e => setSelectedProduct(e.target.value)}
                            >
                                <option value="">Semua Produk</option>
                                {products.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>

                            <button
                                onClick={handleFilter}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition"
                            >
                                Filter
                            </button>
                        </div>

                        <button
                            onClick={() => setIsEntryOpen(true)}
                            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 self-start md:self-auto"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                            Pencatatan Barang Masuk
                        </button>
                    </div>

                    {/* Table */}
                    <div className="overflow-hidden bg-white shadow-xl rounded-2xl border border-gray-100 dark:bg-gray-800 dark:border-gray-700">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left text-sm text-gray-500 dark:text-gray-400">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                    <tr>
                                        <th scope="col" className="px-6 py-4 font-semibold">Waktu</th>
                                        <th scope="col" className="px-6 py-4 font-semibold">Cabang</th>
                                        <th scope="col" className="px-6 py-4 font-semibold">Produk</th>
                                        <th scope="col" className="px-6 py-4 font-semibold">Supplier</th>
                                        <th scope="col" className="px-6 py-4 font-semibold">Tipe</th>
                                        <th scope="col" className="px-6 py-4 font-semibold">Jumlah</th>
                                        <th scope="col" className="px-6 py-4 font-semibold">Keterangan</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {movements.data.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="px-6 py-8 text-center text-gray-400">
                                                Belum ada riwayat pergerakan stok.
                                            </td>
                                        </tr>
                                    ) : (
                                        movements.data.map(m => (
                                            <tr key={m.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                                                <td className="px-6 py-4 font-mono text-xs">
                                                    {new Date(m.created_at).toLocaleString('id-ID')}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-gray-900 dark:text-gray-100">{m.branch?.name}</td>
                                                <td className="px-6 py-4">
                                                    <div className="text-gray-900 dark:text-gray-100 font-semibold">{m.product?.name}</div>
                                                    <div className="text-xs text-gray-400 font-mono">{m.product?.barcode}</div>
                                                </td>
                                                <td className="px-6 py-4">{m.supplier?.name || '-'}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                        m.type === 'in'
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900'
                                                            : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/20 dark:text-red-300 dark:border-red-900'
                                                    }`}>
                                                        {m.type === 'in' ? 'Barang Masuk' : 'Barang Keluar'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 font-bold text-gray-900 dark:text-gray-100">
                                                    {m.type === 'in' ? '+' : '-'}{m.quantity}
                                                </td>
                                                <td className="px-6 py-4 text-xs text-gray-600 dark:text-gray-400">{m.notes}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {movements.links && movements.links.length > 3 && (
                            <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800">
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                    Menampilkan <span className="font-semibold text-gray-800 dark:text-gray-200">{movements.from || 0}</span> sampai <span className="font-semibold text-gray-800 dark:text-gray-200">{movements.to || 0}</span> dari <span className="font-semibold text-gray-800 dark:text-gray-200">{movements.total}</span> data
                                </div>
                                <div className="flex gap-1">
                                    {movements.links.map((link, i) => (
                                        <button
                                            key={i}
                                            disabled={!link.url}
                                            onClick={() => router.get(link.url, { branch_id: selectedBranch, product_id: selectedProduct }, { preserveState: true })}
                                            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white font-medium'
                                                    : link.url
                                                    ? 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                                                    : 'text-gray-400 cursor-not-allowed'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Stock Entry */}
            {isEntryOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Catat Barang Masuk (Supplier)</h3>
                            <button onClick={() => setIsEntryOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                        </div>
                        <form onSubmit={submitEntry} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pilih Cabang</label>
                                <select
                                    required
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-sm focus:ring-indigo-500 focus:border-indigo-500"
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
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pilih Barang</label>
                                <select
                                    required
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-sm focus:ring-indigo-500 focus:border-indigo-500"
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
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pilih Supplier</label>
                                <select
                                    required
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-sm focus:ring-indigo-500 focus:border-indigo-500"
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
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Jumlah (Qty)</label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                                    value={data.quantity}
                                    onChange={e => setData('quantity', parseInt(e.target.value) || 1)}
                                />
                                {errors.quantity && <div className="text-red-500 text-xs mt-1">{errors.quantity}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Keterangan / Notes</label>
                                <textarea
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                                    rows="2"
                                    placeholder="Contoh: Pengiriman barang masuk batch 1..."
                                    value={data.notes}
                                    onChange={e => setData('notes', e.target.value)}
                                />
                                {errors.notes && <div className="text-red-500 text-xs mt-1">{errors.notes}</div>}
                            </div>

                            <div className="flex justify-end gap-2 border-t border-gray-200 dark:border-gray-700 pt-4">
                                <button type="button" onClick={() => setIsEntryOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">Catat Masuk</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
