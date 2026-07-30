import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ products, branches, filters }) {
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedBranch, setSelectedBranch] = useState(filters.branch_id || '');
    const [lowStockFilter, setLowStockFilter] = useState(filters.low_stock || false);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isImportOpen, setIsImportOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    // Form for Create/Edit
    const { data, setData, post, put, delete: destroy, errors, reset, processing } = useForm({
        barcode: '',
        name: '',
        hpp: 0,
        price: 0,
        stocks: branches.map(b => ({ branch_id: b.id, stock: 0, min_stock: 5 }))
    });

    // Form for Import
    const { data: importData, setData: setImportData, post: postImport, errors: importErrors, processing: importing } = useForm({
        file: null
    });

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilters({ search: searchTerm, branch_id: selectedBranch, low_stock: lowStockFilter });
    };

    const handleBranchChange = (e) => {
        const val = e.target.value;
        setSelectedBranch(val);
        applyFilters({ search: searchTerm, branch_id: val, low_stock: lowStockFilter });
    };

    const handleLowStockChange = (e) => {
        const val = e.target.checked;
        setLowStockFilter(val);
        applyFilters({ search: searchTerm, branch_id: selectedBranch, low_stock: val });
    };

    const applyFilters = (newFilters) => {
        router.get(route('products.index'), newFilters, {
            preserveState: true,
            replace: true
        });
    };

    const openCreateModal = () => {
        reset();
        setIsCreateOpen(true);
    };

    const submitCreate = (e) => {
        e.preventDefault();
        post(route('products.store'), {
            onSuccess: () => {
                setIsCreateOpen(false);
                reset();
            }
        });
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        
        // Map existing stocks or default to 0
        const mappedStocks = branches.map(b => {
            const match = product.stocks.find(s => s.branch_id === b.id);
            return {
                branch_id: b.id,
                stock: match ? match.stock : 0,
                min_stock: match ? match.min_stock : 5
            };
        });

        setData({
            barcode: product.barcode,
            name: product.name,
            hpp: product.hpp,
            price: product.price,
            stocks: mappedStocks
        });
        setIsEditOpen(true);
    };

    const submitEdit = (e) => {
        e.preventDefault();
        put(route('products.update', editingProduct.id), {
            onSuccess: () => {
                setIsEditOpen(false);
                setEditingProduct(null);
                reset();
            }
        });
    };

    const handleDelete = (id) => {
        if (confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
            destroy(route('products.destroy', id));
        }
    };

    const submitImport = (e) => {
        e.preventDefault();
        postImport(route('products.import'), {
            onSuccess: () => {
                setIsImportOpen(false);
                setImportData('file', null);
            }
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Manajemen Stok & Produk (Inventory)</h2>}
        >
            <Head title="Inventory" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    
                    {/* Filter and Actions Bar */}
                    <div className="mb-6 flex flex-col items-stretch gap-4 md:flex-row md:items-center md:justify-between">
                        {/* Search and Filters */}
                        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-xl shadow dark:bg-gray-800 border border-gray-100 dark:border-gray-700 flex-1">
                            <div className="relative flex-1 min-w-[200px]">
                                <input
                                    type="text"
                                    placeholder="Cari barcode atau nama..."
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            
                            <select
                                className="rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                value={selectedBranch}
                                onChange={handleBranchChange}
                            >
                                <option value="">Semua Cabang</option>
                                {branches.map(b => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>

                            <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-gray-700 dark:text-gray-300">
                                <input
                                    type="checkbox"
                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900"
                                    checked={lowStockFilter}
                                    onChange={handleLowStockChange}
                                />
                                Stok Menipis
                            </label>

                            <button
                                type="submit"
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition"
                            >
                                Filter
                            </button>
                        </form>

                        {/* Action buttons */}
                        <div className="flex gap-2">
                            <button
                                onClick={openCreateModal}
                                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition shadow-lg shadow-emerald-500/20 flex items-center gap-1.5"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                </svg>
                                Tambah Barang
                            </button>
                            <button
                                onClick={() => setIsImportOpen(true)}
                                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition shadow-lg shadow-blue-500/20 flex items-center gap-1.5"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
                                </svg>
                                Impor Excel
                            </button>
                        </div>
                    </div>

                    {/* Low stock indicators banner */}
                    {products.data.some(p => p.stocks.some(s => s.stock <= s.min_stock)) && (
                        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg dark:bg-red-950/20 dark:border-red-600 flex items-center gap-3">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                            </span>
                            <span className="text-sm font-medium text-red-700 dark:text-red-300">
                                Perhatian: Beberapa produk memiliki stok di bawah batas minimum (Low Stock Alert).
                            </span>
                        </div>
                    )}

                    {/* Products Grid / Table */}
                    <div className="overflow-hidden bg-white shadow-xl rounded-2xl border border-gray-100 dark:bg-gray-800 dark:border-gray-700">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left text-sm text-gray-500 dark:text-gray-400">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                    <tr>
                                        <th scope="col" className="px-6 py-4 font-semibold">Barcode</th>
                                        <th scope="col" className="px-6 py-4 font-semibold">Nama Barang</th>
                                        <th scope="col" className="px-6 py-4 font-semibold">HPP (Harga Modal)</th>
                                        <th scope="col" className="px-6 py-4 font-semibold">Harga Jual</th>
                                        <th scope="col" className="px-6 py-4 font-semibold">Stok per Cabang</th>
                                        <th scope="col" className="px-6 py-4 font-semibold text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {products.data.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-8 text-center text-gray-400">
                                                Tidak ada produk ditemukan.
                                            </td>
                                        </tr>
                                    ) : (
                                        products.data.map(product => {
                                            return (
                                                <tr key={product.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                                                    <td className="px-6 py-4 font-mono font-medium text-gray-900 dark:text-gray-100">{product.barcode}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-gray-900 dark:text-gray-100">{product.name}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                                                        Rp {Number(product.hpp).toLocaleString('id-ID')}
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-900 dark:text-gray-100 font-semibold">
                                                        Rp {Number(product.price).toLocaleString('id-ID')}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-wrap gap-2">
                                                            {branches.map(branch => {
                                                                const stockMatch = product.stocks.find(s => s.branch_id === branch.id);
                                                                const qty = stockMatch ? stockMatch.stock : 0;
                                                                const min = stockMatch ? stockMatch.min_stock : 5;
                                                                const isLow = qty <= min;
                                                                return (
                                                                    <div
                                                                        key={branch.id}
                                                                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                                            isLow
                                                                                ? 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-900/50 animate-pulse'
                                                                                : 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300'
                                                                        }`}
                                                                    >
                                                                        <span>{branch.name}:</span>
                                                                        <span className={isLow ? 'font-bold' : ''}>{qty}</span>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex justify-end gap-3">
                                                            <button
                                                                onClick={() => openEditModal(product)}
                                                                className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200 font-medium"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(product.id)}
                                                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-200 font-medium"
                                                            >
                                                                Hapus
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {products.links && products.links.length > 3 && (
                            <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800">
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                    Menampilkan <span className="font-semibold text-gray-800 dark:text-gray-200">{products.from || 0}</span> sampai <span className="font-semibold text-gray-800 dark:text-gray-200">{products.to || 0}</span> dari <span className="font-semibold text-gray-800 dark:text-gray-200">{products.total}</span> data
                                </div>
                                <div className="flex gap-1">
                                    {products.links.map((link, i) => (
                                        <button
                                            key={i}
                                            disabled={!link.url}
                                            onClick={() => router.get(link.url, { search: searchTerm, branch_id: selectedBranch, low_stock: lowStockFilter }, { preserveState: true })}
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

            {/* Modal Create */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Tambah Produk Baru</h3>
                            <button onClick={() => setIsCreateOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                        </div>
                        <form onSubmit={submitCreate} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Barcode</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={data.barcode}
                                        onChange={e => setData('barcode', e.target.value)}
                                    />
                                    {errors.barcode && <div className="text-red-500 text-xs mt-1">{errors.barcode}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Barang</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={data.name}
                                        onChange={e => setData('name', e.target.value)}
                                    />
                                    {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Harga Beli / HPP (Rp)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={data.hpp}
                                        onChange={e => setData('hpp', parseFloat(e.target.value))}
                                    />
                                    {errors.hpp && <div className="text-red-500 text-xs mt-1">{errors.hpp}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Harga Jual (Rp)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={data.price}
                                        onChange={e => setData('price', parseFloat(e.target.value))}
                                    />
                                    {errors.price && <div className="text-red-500 text-xs mt-1">{errors.price}</div>}
                                </div>
                            </div>

                            {/* Stock setting per branch */}
                            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                                <h4 className="font-bold text-sm text-gray-800 dark:text-gray-200 mb-2">Setting Stok per Cabang</h4>
                                <div className="space-y-3">
                                    {branches.map((b, i) => {
                                        const currentStock = data.stocks.find(s => s.branch_id === b.id);
                                        return (
                                            <div key={b.id} className="grid grid-cols-3 gap-3 items-center bg-gray-50 dark:bg-gray-900 p-2.5 rounded-lg border border-gray-100 dark:border-gray-800">
                                                <span className="text-sm font-semibold text-gray-800 dark:text-gray-300">{b.name}</span>
                                                <div>
                                                    <label className="block text-[10px] uppercase font-bold text-gray-500">Stok Awal</label>
                                                    <input
                                                        type="number"
                                                        className="w-full rounded border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-xs py-1"
                                                        value={currentStock ? currentStock.stock : 0}
                                                        onChange={e => {
                                                            const newStocks = [...data.stocks];
                                                            const idx = newStocks.findIndex(s => s.branch_id === b.id);
                                                            if (idx !== -1) {
                                                                newStocks[idx].stock = parseInt(e.target.value) || 0;
                                                                setData('stocks', newStocks);
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] uppercase font-bold text-gray-500">Limit Minimum</label>
                                                    <input
                                                        type="number"
                                                        className="w-full rounded border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-xs py-1"
                                                        value={currentStock ? currentStock.min_stock : 5}
                                                        onChange={e => {
                                                            const newStocks = [...data.stocks];
                                                            const idx = newStocks.findIndex(s => s.branch_id === b.id);
                                                            if (idx !== -1) {
                                                                newStocks[idx].min_stock = parseInt(e.target.value) || 0;
                                                                setData('stocks', newStocks);
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 border-t border-gray-200 dark:border-gray-700 pt-4">
                                <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Edit */}
            {isEditOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Edit Produk: {editingProduct?.name}</h3>
                            <button onClick={() => setIsEditOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                        </div>
                        <form onSubmit={submitEdit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Barcode</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={data.barcode}
                                        onChange={e => setData('barcode', e.target.value)}
                                    />
                                    {errors.barcode && <div className="text-red-500 text-xs mt-1">{errors.barcode}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Barang</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={data.name}
                                        onChange={e => setData('name', e.target.value)}
                                    />
                                    {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Harga Beli / HPP (Rp)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={data.hpp}
                                        onChange={e => setData('hpp', parseFloat(e.target.value))}
                                    />
                                    {errors.hpp && <div className="text-red-500 text-xs mt-1">{errors.hpp}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Harga Jual (Rp)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={data.price}
                                        onChange={e => setData('price', parseFloat(e.target.value))}
                                    />
                                    {errors.price && <div className="text-red-500 text-xs mt-1">{errors.price}</div>}
                                </div>
                            </div>

                            {/* Stock setting per branch */}
                            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                                <h4 className="font-bold text-sm text-gray-800 dark:text-gray-200 mb-2">Setting Stok per Cabang</h4>
                                <div className="space-y-3">
                                    {branches.map((b, i) => {
                                        const currentStock = data.stocks.find(s => s.branch_id === b.id);
                                        return (
                                            <div key={b.id} className="grid grid-cols-3 gap-3 items-center bg-gray-50 dark:bg-gray-900 p-2.5 rounded-lg border border-gray-100 dark:border-gray-800">
                                                <span className="text-sm font-semibold text-gray-800 dark:text-gray-300">{b.name}</span>
                                                <div>
                                                    <label className="block text-[10px] uppercase font-bold text-gray-500">Stok</label>
                                                    <input
                                                        type="number"
                                                        className="w-full rounded border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-xs py-1"
                                                        value={currentStock ? currentStock.stock : 0}
                                                        onChange={e => {
                                                            const newStocks = [...data.stocks];
                                                            const idx = newStocks.findIndex(s => s.branch_id === b.id);
                                                            if (idx !== -1) {
                                                                newStocks[idx].stock = parseInt(e.target.value) || 0;
                                                                setData('stocks', newStocks);
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] uppercase font-bold text-gray-500">Limit Minimum</label>
                                                    <input
                                                        type="number"
                                                        className="w-full rounded border-gray-300 dark:border-gray-700 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-xs py-1"
                                                        value={currentStock ? currentStock.min_stock : 5}
                                                        onChange={e => {
                                                            const newStocks = [...data.stocks];
                                                            const idx = newStocks.findIndex(s => s.branch_id === b.id);
                                                            if (idx !== -1) {
                                                                newStocks[idx].min_stock = parseInt(e.target.value) || 0;
                                                                setData('stocks', newStocks);
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 border-t border-gray-200 dark:border-gray-700 pt-4">
                                <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium">Simpan Perubahan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import Excel */}
            {isImportOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Impor Produk Massal</h3>
                            <button onClick={() => setIsImportOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                        </div>
                        <form onSubmit={submitImport} className="space-y-4">
                            <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                Unduh template untuk format yang sesuai sebelum melakukan impor data.
                                <div className="mt-2">
                                    <a
                                        href={route('products.template')}
                                        className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 font-semibold inline-flex items-center gap-1"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                                        </svg>
                                        Unduh Template CSV
                                    </a>
                                </div>
                            </div>

                            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 text-center hover:border-indigo-500 transition-colors">
                                <input
                                    type="file"
                                    required
                                    accept=".xlsx,.xls,.csv"
                                    className="hidden"
                                    id="excel-file"
                                    onChange={e => setImportData('file', e.target.files[0])}
                                />
                                <label htmlFor="excel-file" className="cursor-pointer block">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-gray-400 mx-auto mb-2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
                                    </svg>
                                    <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Pilih File Excel / CSV</span>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Maksimal file 5MB</p>
                                    {importData.file && (
                                        <div className="mt-3 p-2 bg-indigo-50 dark:bg-indigo-950/20 text-xs text-indigo-700 dark:text-indigo-300 rounded font-semibold truncate">
                                            {importData.file.name}
                                        </div>
                                    )}
                                </label>
                            </div>

                            {importErrors.file && <div className="text-red-500 text-xs">{importErrors.file}</div>}
                            {importErrors.import_error && (
                                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg text-red-700 dark:text-red-400 text-xs font-mono whitespace-pre-wrap max-h-32 overflow-y-auto">
                                    {importErrors.import_error}
                                </div>
                            )}

                            <div className="flex justify-end gap-2 border-t border-gray-200 dark:border-gray-700 pt-4">
                                <button type="button" onClick={() => setIsImportOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={importing} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium">Mulai Impor</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
