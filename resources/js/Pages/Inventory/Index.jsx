import OwnerLayout from '@/Layouts/OwnerLayout';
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
        if (e) e.preventDefault();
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
        <OwnerLayout>
            <Head title="Inventory" />

            <div className="space-y-6">
                {/* Header Title & Actions */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E5EA] pb-5">
                    <div>
                        <h1 className="text-3xl font-extrabold text-[#1A1D23]">Data Inventory Barang</h1>
                        <p className="text-sm text-[#6B7280] mt-1">Kelola data barang elektronik, HPP, harga jual, dan stok per cabang.</p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={openCreateModal}
                            className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#2563EB]/90 text-white rounded-lg text-sm font-bold shadow transition flex items-center gap-1.5 cursor-pointer"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                            Tambah Barang
                        </button>
                        <button
                            onClick={() => setIsImportOpen(true)}
                            className="px-5 py-2.5 bg-[#16A34A] hover:bg-[#16A34A]/90 text-white rounded-lg text-sm font-bold shadow transition flex items-center gap-1.5 cursor-pointer"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
                            </svg>
                            Impor Excel
                        </button>
                    </div>
                </div>

                {/* Filters Row */}
                <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E5EA] shadow-sm flex flex-col md:flex-row md:items-center gap-4">
                    <form onSubmit={handleSearch} className="flex-1 flex flex-wrap items-center gap-3">
                        <div className="relative flex-1 min-w-[240px]">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                                <svg className="w-5 h-5 text-[#6B7280]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </span>
                            <input
                                type="text"
                                placeholder="Cari barcode atau nama barang..."
                                className="w-full pl-10 rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB]"
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    // Live filter as user types
                                    router.get(route('products.index'), {
                                        search: e.target.value,
                                        branch_id: selectedBranch,
                                        low_stock: lowStockFilter
                                    }, { preserveState: true, replace: true });
                                }}
                            />
                        </div>
                        
                        <select
                            className="rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB] cursor-pointer font-semibold py-2 px-3 shadow-sm"
                            value={selectedBranch}
                            onChange={handleBranchChange}
                        >
                            <option value="">Semua Cabang</option>
                            {branches.map(b => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </select>

                        <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-[#1A1D23] font-bold">
                            <input
                                type="checkbox"
                                className="rounded border-[#E2E5EA] text-[#2563EB] focus:ring-[#2563EB] h-5 w-5"
                                checked={lowStockFilter}
                                onChange={handleLowStockChange}
                            />
                            Tampilkan Stok Menipis
                        </label>
                    </form>
                </div>

                {/* Table Data (Spreadsheet Style) */}
                <div className="bg-[#FFFFFF] rounded-2xl border border-[#E2E5EA] shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm text-[#6B7280]">
                            <thead className="bg-[#F5F6F8] text-xs uppercase text-[#1A1D23] font-extrabold border-b border-[#E2E5EA]">
                                <tr>
                                    <th scope="col" className="px-6 py-4">Kode (Barcode)</th>
                                    <th scope="col" className="px-6 py-4">Nama Barang</th>
                                    <th scope="col" className="px-6 py-4">HPP (Harga Modal)</th>
                                    <th scope="col" className="px-6 py-4">Harga Jual</th>
                                    <th scope="col" className="px-6 py-4">Stok per Cabang</th>
                                    <th scope="col" className="px-6 py-4 text-center">Status</th>
                                    <th scope="col" className="px-6 py-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E5EA]">
                                {products.data.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-12 text-center text-[#6B7280] font-semibold">
                                            Tidak ada barang ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    products.data.map(product => {
                                        // Determine if low stock on selected branch (or any branch if semua)
                                        let isLow = false;
                                        if (selectedBranch) {
                                            const match = product.stocks.find(s => s.branch_id == selectedBranch);
                                            isLow = match ? (match.stock <= match.min_stock) : false;
                                        } else {
                                            isLow = product.stocks.some(s => s.stock <= s.min_stock);
                                        }

                                        return (
                                            <tr
                                                key={product.id}
                                                className={`transition-colors duration-150 ${
                                                    isLow
                                                        ? 'bg-[#FEE2E2] hover:bg-[#FEE2E2]/80'
                                                        : 'hover:bg-[#F5F6F8]/40 odd:bg-[#FFFFFF] even:bg-[#F5F6F8]/20'
                                                }`}
                                            >
                                                {/* Barcode */}
                                                <td className="px-6 py-4 font-mono font-bold text-[#1A1D23]">{product.barcode}</td>
                                                
                                                {/* Nama Barang */}
                                                <td className="px-6 py-4 font-bold text-[#1A1D23]">{product.name}</td>
                                                
                                                {/* HPP */}
                                                <td className="px-6 py-4 text-[#1A1D23]">
                                                    Rp {Number(product.hpp).toLocaleString('id-ID')}
                                                </td>
                                                
                                                {/* Harga Jual */}
                                                <td className="px-6 py-4 text-[#1A1D23] font-bold">
                                                    Rp {Number(product.price).toLocaleString('id-ID')}
                                                </td>
                                                
                                                {/* Stok per Cabang */}
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap gap-2">
                                                        {branches.map(branch => {
                                                            const stockMatch = product.stocks.find(s => s.branch_id === branch.id);
                                                            const qty = stockMatch ? stockMatch.stock : 0;
                                                            const min = stockMatch ? stockMatch.min_stock : 5;
                                                            const branchLow = qty <= min;
                                                            return (
                                                                <div
                                                                    key={branch.id}
                                                                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                                        branchLow
                                                                            ? 'bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20'
                                                                            : 'bg-[#F5F6F8] text-[#1A1D23] border border-[#E2E5EA]'
                                                                    }`}
                                                                >
                                                                    <span>{branch.name}:</span>
                                                                    <span className="font-bold">{qty}</span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </td>

                                                {/* Status Badge */}
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                                                        isLow
                                                            ? 'bg-[#DC2626] text-white'
                                                            : 'bg-[#16A34A] text-white'
                                                    }`}>
                                                        {isLow ? '🔴 Rendah' : '🟢 Aman'}
                                                    </span>
                                                </td>

                                                {/* Aksi */}
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-3">
                                                        <button
                                                            onClick={() => openEditModal(product)}
                                                            className="p-1 bg-[#F5F6F8] hover:bg-[#2563EB]/10 text-[#6B7280] hover:text-[#2563EB] rounded transition duration-150 cursor-pointer"
                                                            title="Edit Barang"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(product.id)}
                                                            className="p-1 bg-[#F5F6F8] hover:bg-[#DC2626]/10 text-[#6B7280] hover:text-[#DC2626] rounded transition duration-150 cursor-pointer"
                                                            title="Hapus Barang"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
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
                        <div className="flex items-center justify-between border-t border-[#E2E5EA] px-6 py-4 bg-[#F5F6F8]/50">
                            <div className="text-sm text-[#6B7280]">
                                Menampilkan <span className="font-bold text-[#1A1D23]">{products.from || 0}</span> sampai <span className="font-bold text-[#1A1D23]">{products.to || 0}</span> dari <span className="font-bold text-[#1A1D23]">{products.total}</span> data
                            </div>
                            <div className="flex gap-1">
                                {products.links.map((link, i) => (
                                    <button
                                        key={i}
                                        disabled={!link.url}
                                        onClick={() => router.get(link.url, { search: searchTerm, branch_id: selectedBranch, low_stock: lowStockFilter }, { preserveState: true })}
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

            {/* Modal Create */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="bg-[#FFFFFF] rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#E2E5EA] max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-5 border-b border-[#E2E5EA] pb-3">
                            <h3 className="text-xl font-bold text-[#1A1D23]">Tambah Produk Baru</h3>
                            <button onClick={() => setIsCreateOpen(false)} className="text-[#6B7280] hover:text-[#1A1D23] text-2xl font-bold cursor-pointer">&times;</button>
                        </div>
                        <form onSubmit={submitCreate} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-[#1A1D23] mb-1">Barcode</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB]"
                                        value={data.barcode}
                                        onChange={e => setData('barcode', e.target.value)}
                                    />
                                    {errors.barcode && <div className="text-red-500 text-xs mt-1">{errors.barcode}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#1A1D23] mb-1">Nama Barang</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB]"
                                        value={data.name}
                                        onChange={e => setData('name', e.target.value)}
                                    />
                                    {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#1A1D23] mb-1">Harga Beli / HPP (Rp)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB]"
                                        value={data.hpp}
                                        onChange={e => setData('hpp', parseFloat(e.target.value))}
                                    />
                                    {errors.hpp && <div className="text-red-500 text-xs mt-1">{errors.hpp}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#1A1D23] mb-1">Harga Jual (Rp)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB]"
                                        value={data.price}
                                        onChange={e => setData('price', parseFloat(e.target.value))}
                                    />
                                    {errors.price && <div className="text-red-500 text-xs mt-1">{errors.price}</div>}
                                </div>
                            </div>

                            {/* Stock setting per branch */}
                            <div className="border-t border-[#E2E5EA] pt-4">
                                <h4 className="font-bold text-sm text-[#1A1D23] mb-3">Atur Stok per Cabang</h4>
                                <div className="space-y-3">
                                    {branches.map((b, i) => {
                                        const currentStock = data.stocks.find(s => s.branch_id === b.id);
                                        return (
                                            <div key={b.id} className="grid grid-cols-3 gap-3 items-center bg-[#F5F6F8] p-3 rounded-xl border border-[#E2E5EA]">
                                                <span className="text-sm font-bold text-[#1A1D23]">{b.name}</span>
                                                <div>
                                                    <label className="block text-[10px] uppercase font-bold text-[#6B7280] mb-0.5">Stok Awal</label>
                                                    <input
                                                        type="number"
                                                        className="w-full rounded border-[#E2E5EA] text-[#1A1D23] text-xs py-1"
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
                                                    <label className="block text-[10px] uppercase font-bold text-[#6B7280] mb-0.5">Limit Minimum</label>
                                                    <input
                                                        type="number"
                                                        className="w-full rounded border-[#E2E5EA] text-[#1A1D23] text-xs py-1"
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

                            <div className="flex justify-end gap-2 border-t border-[#E2E5EA] pt-4">
                                <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 border border-[#E2E5EA] text-[#6B7280] hover:bg-[#F5F6F8] rounded-lg text-sm font-bold transition cursor-pointer">Batal</button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-[#2563EB] hover:bg-[#2563EB]/90 text-white rounded-lg text-sm font-bold transition cursor-pointer">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Edit */}
            {isEditOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="bg-[#FFFFFF] rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#E2E5EA] max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-5 border-b border-[#E2E5EA] pb-3">
                            <h3 className="text-xl font-bold text-[#1A1D23]">Edit Produk: {editingProduct?.name}</h3>
                            <button onClick={() => setIsEditOpen(false)} className="text-[#6B7280] hover:text-[#1A1D23] text-2xl font-bold cursor-pointer">&times;</button>
                        </div>
                        <form onSubmit={submitEdit} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-[#1A1D23] mb-1">Barcode</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB]"
                                        value={data.barcode}
                                        onChange={e => setData('barcode', e.target.value)}
                                    />
                                    {errors.barcode && <div className="text-red-500 text-xs mt-1">{errors.barcode}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#1A1D23] mb-1">Nama Barang</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB]"
                                        value={data.name}
                                        onChange={e => setData('name', e.target.value)}
                                    />
                                    {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#1A1D23] mb-1">Harga Beli / HPP (Rp)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB]"
                                        value={data.hpp}
                                        onChange={e => setData('hpp', parseFloat(e.target.value))}
                                    />
                                    {errors.hpp && <div className="text-red-500 text-xs mt-1">{errors.hpp}</div>}
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#1A1D23] mb-1">Harga Jual (Rp)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full rounded-lg border-[#E2E5EA] text-[#1A1D23] text-sm focus:ring-[#2563EB] focus:border-[#2563EB]"
                                        value={data.price}
                                        onChange={e => setData('price', parseFloat(e.target.value))}
                                    />
                                    {errors.price && <div className="text-red-500 text-xs mt-1">{errors.price}</div>}
                                </div>
                            </div>

                            {/* Stock setting per branch */}
                            <div className="border-t border-[#E2E5EA] pt-4">
                                <h4 className="font-bold text-sm text-[#1A1D23] mb-3">Atur Stok per Cabang</h4>
                                <div className="space-y-3">
                                    {branches.map((b, i) => {
                                        const currentStock = data.stocks.find(s => s.branch_id === b.id);
                                        return (
                                            <div key={b.id} className="grid grid-cols-3 gap-3 items-center bg-[#F5F6F8] p-3 rounded-xl border border-[#E2E5EA]">
                                                <span className="text-sm font-bold text-[#1A1D23]">{b.name}</span>
                                                <div>
                                                    <label className="block text-[10px] uppercase font-bold text-[#6B7280] mb-0.5">Stok</label>
                                                    <input
                                                        type="number"
                                                        className="w-full rounded border-[#E2E5EA] text-[#1A1D23] text-xs py-1"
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
                                                    <label className="block text-[10px] uppercase font-bold text-[#6B7280] mb-0.5">Limit Minimum</label>
                                                    <input
                                                        type="number"
                                                        className="w-full rounded border-[#E2E5EA] text-[#1A1D23] text-xs py-1"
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

                            <div className="flex justify-end gap-2 border-t border-[#E2E5EA] pt-4">
                                <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 border border-[#E2E5EA] text-[#6B7280] hover:bg-[#F5F6F8] rounded-lg text-sm font-bold transition cursor-pointer">Batal</button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-[#2563EB] hover:bg-[#2563EB]/90 text-white rounded-lg text-sm font-bold transition cursor-pointer">Simpan Perubahan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import Excel */}
            {isImportOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 border border-[#E2E5EA] shadow-2xl">
                        <div className="flex justify-between items-center mb-4 border-b border-[#E2E5EA] pb-3">
                            <h3 className="text-xl font-bold text-[#1A1D23]">Impor Produk Massal</h3>
                            <button onClick={() => setIsImportOpen(false)} className="text-[#6B7280] hover:text-[#1A1D23] text-2xl font-bold cursor-pointer">&times;</button>
                        </div>
                        <form onSubmit={submitImport} className="space-y-4">
                            <div className="text-sm text-[#6B7280] mb-2 leading-relaxed">
                                Unduh template Excel terlebih dahulu, lengkapi data barang dan stok, lalu upload kembali file tersebut ke sistem.
                                <div className="mt-3">
                                    <a
                                        href={route('products.template')}
                                        className="text-[#2563EB] hover:underline font-bold inline-flex items-center gap-1"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                        </svg>
                                        Unduh Template Excel
                                    </a>
                                </div>
                            </div>

                            <div className="border-2 border-dashed border-[#E2E5EA] hover:border-[#2563EB] rounded-xl p-6 text-center transition duration-150 bg-[#F5F6F8]/50">
                                <input
                                    type="file"
                                    required
                                    accept=".xlsx,.xls,.csv"
                                    className="hidden"
                                    id="excel-file"
                                    onChange={e => setImportData('file', e.target.files[0])}
                                />
                                <label htmlFor="excel-file" className="cursor-pointer block">
                                    <svg className="w-12 h-12 text-[#6B7280] mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m-9 1V4a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                                    </svg>
                                    <span className="text-sm font-bold text-[#2563EB]">Pilih File Excel / CSV</span>
                                    <p className="text-xs text-[#6B7280] mt-1">Maksimal ukuran file 5MB</p>
                                    {importData.file && (
                                        <div className="mt-3 p-2 bg-[#2563EB]/10 text-xs text-[#2563EB] rounded font-bold truncate">
                                            {importData.file.name}
                                        </div>
                                    )}
                                </label>
                            </div>

                            {importErrors.file && <div className="text-red-500 text-xs">{importErrors.file}</div>}
                            {importErrors.import_error && (
                                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-mono whitespace-pre-wrap max-h-32 overflow-y-auto">
                                    {importErrors.import_error}
                                </div>
                            )}

                            <div className="flex justify-end gap-2 border-t border-[#E2E5EA] pt-4">
                                <button type="button" onClick={() => setIsImportOpen(false)} className="px-4 py-2 border border-[#E2E5EA] text-[#6B7280] hover:bg-[#F5F6F8] rounded-lg text-sm font-bold transition cursor-pointer">Batal</button>
                                <button type="submit" disabled={importing} className="px-4 py-2 bg-[#2563EB] hover:bg-[#2563EB]/90 text-white rounded-lg text-sm font-bold transition cursor-pointer">Mulai Impor</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </OwnerLayout>
    );
}
