import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Dashboard({ metrics, chartData, topProducts, lowStockItems, branches, filters }) {
    const [selectedBranch, setSelectedBranch] = useState(filters.branch_id || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    const [hoveredData, setHoveredData] = useState(null);

    const handleFilter = (e) => {
        if (e) e.preventDefault();
        router.get(route('dashboard'), {
            branch_id: selectedBranch,
            start_date: startDate,
            end_date: endDate
        }, {
            preserveState: true,
            replace: true
        });
    };

    const handleExportExcel = () => {
        window.open(route('dashboard.export.excel', {
            branch_id: selectedBranch,
            start_date: startDate,
            end_date: endDate
        }));
    };

    const handleExportPdf = () => {
        window.open(route('dashboard.export.pdf', {
            branch_id: selectedBranch,
            start_date: startDate,
            end_date: endDate
        }));
    };

    // Calculate maximum value for SVG Chart scaling
    const maxRevenue = chartData.length > 0
        ? Math.max(...chartData.map(d => parseFloat(d.revenue)))
        : 1000000;
    
    // Draw SVG Chart Path & Points
    const chartHeight = 220;
    const chartWidth = 700;
    const padding = 40;

    const points = chartData.map((d, index) => {
        const x = padding + (index * (chartWidth - padding * 2)) / Math.max(1, chartData.length - 1);
        const revenueVal = parseFloat(d.revenue) || 0;
        const y = chartHeight - padding - (revenueVal * (chartHeight - padding * 2)) / Math.max(1, maxRevenue);
        return { x, y, data: d };
    });

    const pathD = points.length > 0
        ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
        : '';

    const areaD = points.length > 0
        ? `${pathD} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z`
        : '';

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Dashboard Owner & Laporan Analitik</h2>}
        >
            <Head title="Owner Dashboard" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    
                    {/* Filters & Export Options */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-800 p-5 rounded-2xl shadow border border-gray-100 dark:border-gray-700">
                        <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-3 flex-1">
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

                            <input
                                type="date"
                                className="rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                value={startDate}
                                onChange={e => setStartDate(e.target.value)}
                            />

                            <span className="text-gray-400 text-xs">s/d</span>

                            <input
                                type="date"
                                className="rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                value={endDate}
                                onChange={e => setEndDate(e.target.value)}
                            />

                            <button
                                type="submit"
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                            >
                                Terapkan
                            </button>
                        </form>

                        <div className="flex gap-2">
                            <button
                                onClick={handleExportExcel}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold transition flex items-center gap-1.5"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                                </svg>
                                Laporan Excel
                            </button>
                            <button
                                onClick={handleExportPdf}
                                className="px-4 py-2 bg-red-650 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition flex items-center gap-1.5"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                                </svg>
                                Laba / Rugi PDF
                            </button>
                        </div>
                    </div>

                    {/* Metrics Summaries Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow border border-gray-100 dark:border-gray-700 flex flex-col justify-between">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pendapatan Hari Ini</span>
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white mt-2">
                                Rp {metrics.today_revenue.toLocaleString('id-ID')}
                            </h3>
                            <span className="text-[10px] text-gray-400 mt-1">Cabang terpilih</span>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow border border-gray-100 dark:border-gray-700 flex flex-col justify-between">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pendapatan Bulan Ini</span>
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white mt-2">
                                Rp {metrics.this_month_revenue.toLocaleString('id-ID')}
                            </h3>
                            <span className="text-[10px] text-gray-400 mt-1">Akumulasi bulan berjalan</span>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow border border-gray-100 dark:border-gray-700 flex flex-col justify-between bg-gradient-to-br from-indigo-50/50 to-indigo-100/10 dark:from-indigo-950/10 dark:to-indigo-900/5">
                            <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">Total Omset Periode</span>
                            <h3 className="text-2xl font-black text-indigo-650 dark:text-indigo-400 mt-2">
                                Rp {metrics.total_revenue.toLocaleString('id-ID')}
                            </h3>
                            <span className="text-[10px] text-gray-400 mt-1">Berdasarkan filter tanggal</span>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow border border-gray-100 dark:border-gray-700 flex flex-col justify-between bg-gradient-to-br from-emerald-50/50 to-emerald-100/10 dark:from-emerald-950/10 dark:to-emerald-900/5">
                            <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Estimasi Untung Bersih</span>
                            <h3 className="text-2xl font-black text-emerald-650 dark:text-emerald-400 mt-2">
                                Rp {metrics.total_profit.toLocaleString('id-ID')}
                            </h3>
                            <span className="text-[10px] text-gray-400 mt-1">Omset dikurangi HPP Barang</span>
                        </div>
                    </div>

                    {/* Chart & Low Stock alerts */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* Interactive SVG Chart */}
                        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow border border-gray-100 dark:border-gray-700">
                            <h3 className="font-bold text-base text-gray-800 dark:text-gray-200 mb-4">Tren Pendapatan Harian</h3>
                            {chartData.length === 0 ? (
                                <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
                                    Tidak ada data untuk periode ini.
                                </div>
                            ) : (
                                <div className="relative">
                                    <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible">
                                        <defs>
                                            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                                                <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
                                            </linearGradient>
                                        </defs>

                                        {/* Grid Lines */}
                                        <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="#e5e7eb" strokeDasharray="4 4" className="dark:stroke-gray-700" />
                                        <line x1={padding} y1={(chartHeight) / 2} x2={chartWidth - padding} y2={(chartHeight) / 2} stroke="#e5e7eb" strokeDasharray="4 4" className="dark:stroke-gray-700" />
                                        <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#d1d5db" className="dark:stroke-gray-600" />

                                        {/* Area Path */}
                                        <path d={areaD} fill="url(#chartGradient)" />

                                        {/* Line Path */}
                                        <path d={pathD} fill="none" stroke="#4f46e5" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />

                                        {/* Interactive Hover Dots */}
                                        {points.map((p, i) => (
                                            <g key={i}>
                                                <circle
                                                    cx={p.x}
                                                    cy={p.y}
                                                    r={hoveredData?.date === p.data.date ? 6 : 4}
                                                    fill={hoveredData?.date === p.data.date ? "#4f46e5" : "#818cf8"}
                                                    stroke="#ffffff"
                                                    strokeWidth={2}
                                                    className="cursor-pointer transition-all duration-150"
                                                    onMouseEnter={() => setHoveredData(p.data)}
                                                    onMouseLeave={() => setHoveredData(null)}
                                                />
                                            </g>
                                        ))}
                                    </svg>

                                    {/* Tooltip Overlay */}
                                    {hoveredData && (
                                        <div className="absolute top-2 right-2 bg-indigo-950 text-white p-3 rounded-lg text-xs shadow-xl border border-indigo-800 font-sans z-10 animate-fade-in">
                                            <p className="font-bold">{new Date(hoveredData.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</p>
                                            <p className="mt-1 text-indigo-300">Pendapatan: <span className="font-extrabold text-white">Rp {Number(hoveredData.revenue).toLocaleString('id-ID')}</span></p>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-[10px] text-gray-400 px-10 mt-1">
                                        <span>{chartData[0]?.date}</span>
                                        <span>{chartData[chartData.length - 1]?.date}</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Low Stock Alerts Box */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow border border-gray-100 dark:border-gray-700 flex flex-col justify-between">
                            <div>
                                <h3 className="font-bold text-base text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-1.5">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                    </span>
                                    Peringatan Stok Tipis
                                </h3>
                                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2">
                                    {lowStockItems.length === 0 ? (
                                        <p className="text-xs text-gray-400 text-center py-12">Semua stok aman.</p>
                                    ) : (
                                        lowStockItems.map((item, idx) => (
                                            <div key={idx} className="flex justify-between items-center text-xs p-2 bg-red-50/50 border border-red-100 dark:bg-red-950/10 dark:border-red-900/50 rounded-lg">
                                                <div className="min-w-0 flex-1 pr-2">
                                                    <p className="font-bold text-red-800 dark:text-red-400 truncate">{item.product_name}</p>
                                                    <p className="text-[10px] text-gray-400 mt-0.5">{item.branch_name} | {item.barcode}</p>
                                                </div>
                                                <div className="text-right">
                                                    <span className="font-bold text-red-650 dark:text-red-400">{item.stock}</span>
                                                    <span className="text-[10px] text-gray-400 block">Limit {item.min_stock}</span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Top 10 selling products */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow border border-gray-100 dark:border-gray-700">
                        <h3 className="font-bold text-base text-gray-800 dark:text-gray-200 mb-4">Top 10 Barang Terlaris</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left text-sm text-gray-500 dark:text-gray-400">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 font-semibold">Rank</th>
                                        <th scope="col" className="px-6 py-3 font-semibold">Barcode</th>
                                        <th scope="col" className="px-6 py-3 font-semibold">Nama Barang</th>
                                        <th scope="col" className="px-6 py-3 font-semibold text-center">Jumlah Terjual</th>
                                        <th scope="col" className="px-6 py-3 text-right font-semibold">Total Omset</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {topProducts.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-6 text-center text-gray-400">
                                                Belum ada data penjualan.
                                            </td>
                                        </tr>
                                    ) : (
                                        topProducts.map((p, idx) => (
                                            <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                                                <td className="px-6 py-3 font-bold text-gray-900 dark:text-white">#{idx + 1}</td>
                                                <td className="px-6 py-3 font-mono text-xs">{p.barcode}</td>
                                                <td className="px-6 py-3 font-semibold text-gray-900 dark:text-white">{p.name}</td>
                                                <td className="px-6 py-3 text-center font-bold text-indigo-600 dark:text-indigo-400">{p.quantity} unit</td>
                                                <td className="px-6 py-3 text-right font-black text-gray-900 dark:text-white">
                                                    Rp {p.sales.toLocaleString('id-ID')}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
