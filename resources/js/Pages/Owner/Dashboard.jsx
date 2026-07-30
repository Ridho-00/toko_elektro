import OwnerLayout from '@/Layouts/OwnerLayout';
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
        <OwnerLayout>
            <Head title="Owner Dashboard" />

            <div className="space-y-6">
                {/* Header Title & Cabang Filter */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E5EA] pb-5">
                    <div>
                        <h1 className="text-3xl font-extrabold text-[#1A1D23]">Halo, Owner 👋</h1>
                        <p className="text-sm text-[#6B7280] mt-1">Ringkasan analisis performa seluruh cabang toko elektronik Anda.</p>
                    </div>

                    <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-3">
                        <select
                            className="rounded-lg border-[#E2E5EA] bg-[#FFFFFF] text-[#1A1D23] text-sm font-semibold focus:ring-[#2563EB] focus:border-[#2563EB] py-2 px-3 pr-8 shadow-sm cursor-pointer"
                            value={selectedBranch}
                            onChange={e => {
                                setSelectedBranch(e.target.value);
                                // Trigger filter immediately for select
                                router.get(route('dashboard'), {
                                    branch_id: e.target.value,
                                    start_date: startDate,
                                    end_date: endDate
                                }, { preserveState: true, replace: true });
                            }}
                        >
                            <option value="">Semua Cabang</option>
                            {branches.map(b => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </select>

                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-[#E2E5EA] shadow-sm">
                            <input
                                type="date"
                                className="border-0 p-0 text-[#1A1D23] text-sm focus:ring-0 cursor-pointer font-semibold"
                                value={startDate}
                                onChange={e => setStartDate(e.target.value)}
                            />
                            <span className="text-[#6B7280] text-xs font-bold">s/d</span>
                            <input
                                type="date"
                                className="border-0 p-0 text-[#1A1D23] text-sm focus:ring-0 cursor-pointer font-semibold"
                                value={endDate}
                                onChange={e => setEndDate(e.target.value)}
                            />
                        </div>

                        <button
                            type="submit"
                            className="px-4 py-2 bg-[#2563EB] hover:bg-[#2563EB]/90 text-white rounded-lg text-sm font-bold shadow transition cursor-pointer"
                        >
                            Terapkan
                        </button>
                    </form>
                </div>

                {/* Metrics Summaries Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {/* Pendapatan Hari Ini */}
                    <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#E2E5EA] shadow-sm flex flex-col justify-between">
                        <div>
                            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block">Pendapatan Hari Ini</span>
                            <h3 className="text-3xl font-extrabold text-[#1A1D23] mt-2">
                                Rp {metrics.today_revenue.toLocaleString('id-ID')}
                            </h3>
                        </div>
                        <span className="text-xs text-[#6B7280] mt-4 block">Cabang terpilih</span>
                    </div>

                    {/* Pendapatan Bulan Ini */}
                    <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#E2E5EA] shadow-sm flex flex-col justify-between">
                        <div>
                            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block">Pendapatan Bulan Ini</span>
                            <h3 className="text-3xl font-extrabold text-[#1A1D23] mt-2">
                                Rp {metrics.this_month_revenue.toLocaleString('id-ID')}
                            </h3>
                        </div>
                        <span className="text-xs text-[#6B7280] mt-4 block">Akumulasi bulan berjalan</span>
                    </div>

                    {/* Total Omset Periode */}
                    <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#E2E5EA] shadow-sm flex flex-col justify-between border-l-4 border-l-[#2563EB]">
                        <div>
                            <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wider block">Total Omset Periode</span>
                            <h3 className="text-3xl font-extrabold text-[#2563EB] mt-2">
                                Rp {metrics.total_revenue.toLocaleString('id-ID')}
                            </h3>
                        </div>
                        <span className="text-xs text-[#6B7280] mt-4 block">Sesuai filter tanggal</span>
                    </div>

                    {/* Estimasi Untung Bersih */}
                    <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#E2E5EA] shadow-sm flex flex-col justify-between border-l-4 border-l-[#16A34A]">
                        <div>
                            <span className="text-xs font-bold text-[#16A34A] uppercase tracking-wider block">Estimasi Untung Bersih</span>
                            <h3 className="text-3xl font-extrabold text-[#16A34A] mt-2">
                                Rp {metrics.total_profit.toLocaleString('id-ID')}
                            </h3>
                        </div>
                        <span className="text-xs text-[#6B7280] mt-4 block">Omset dikurangi HPP barang</span>
                    </div>
                </div>

                {/* Chart & Alerts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* SVG Line Chart */}
                    <div className="lg:col-span-2 bg-[#FFFFFF] p-6 rounded-2xl border border-[#E2E5EA] shadow-sm">
                        <h2 className="text-xl font-bold text-[#1A1D23] mb-4">Grafik Penjualan (30 Hari Terakhir)</h2>
                        {chartData.length === 0 ? (
                            <div className="h-56 flex items-center justify-center text-[#6B7280] text-sm">
                                Tidak ada data penjualan untuk periode ini.
                            </div>
                        ) : (
                            <div className="relative">
                                <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible">
                                    <defs>
                                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.2" />
                                            <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                                        </linearGradient>
                                    </defs>

                                    {/* Grid Lines */}
                                    <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="#E2E5EA" strokeDasharray="4 4" />
                                    <line x1={padding} y1={(chartHeight) / 2} x2={chartWidth - padding} y2={(chartHeight) / 2} stroke="#E2E5EA" strokeDasharray="4 4" />
                                    <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#E2E5EA" />

                                    {/* Area Path */}
                                    <path d={areaD} fill="url(#chartGradient)" />

                                    {/* Line Path */}
                                    <path d={pathD} fill="none" stroke="#2563EB" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />

                                    {/* Interactive Hover Dots */}
                                    {points.map((p, i) => (
                                        <g key={i}>
                                            <circle
                                                cx={p.x}
                                                cy={p.y}
                                                r={hoveredData?.date === p.data.date ? 7 : 4.5}
                                                fill={hoveredData?.date === p.data.date ? "#2563EB" : "#60a5fa"}
                                                stroke="#ffffff"
                                                strokeWidth={2.5}
                                                className="cursor-pointer transition-all duration-150"
                                                onMouseEnter={() => setHoveredData(p.data)}
                                                onMouseLeave={() => setHoveredData(null)}
                                            />
                                        </g>
                                    ))}
                                </svg>

                                {/* Tooltip Overlay */}
                                {hoveredData && (
                                    <div className="absolute top-2 right-2 bg-[#1A1D23] text-white p-3 rounded-xl text-xs shadow-lg border border-[#E2E5EA] font-sans z-10">
                                        <p className="font-bold">{new Date(hoveredData.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                        <p className="mt-1 text-[#60a5fa]">Omset: <span className="font-extrabold text-white">Rp {Number(hoveredData.revenue).toLocaleString('id-ID')}</span></p>
                                    </div>
                                )}
                                <div className="flex justify-between text-xs text-[#6B7280] font-bold px-10 mt-2">
                                    <span>{chartData[0]?.date}</span>
                                    <span>{chartData[chartData.length - 1]?.date}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Low Stock Items box */}
                    <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#E2E5EA] shadow-sm flex flex-col">
                        <div className="flex-1">
                            <h2 className="text-xl font-bold text-[#1A1D23] mb-4 flex items-center gap-2">
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-[#DC2626]"></span>
                                </span>
                                Barang Hampir Habis
                            </h2>
                            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2">
                                {lowStockItems.length === 0 ? (
                                    <div className="text-center py-12 text-sm text-[#6B7280]">Semua stok cabang aman.</div>
                                ) : (
                                    lowStockItems.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center text-sm p-3 bg-[#DC2626]/5 border border-[#DC2626]/10 rounded-xl">
                                            <div className="min-w-0 flex-1 pr-2">
                                                <p className="font-bold text-[#DC2626] truncate">{item.product_name}</p>
                                                <p className="text-xs text-[#6B7280] mt-0.5">{item.branch_name} | {item.barcode}</p>
                                            </div>
                                            <div className="text-right">
                                                <span className="font-extrabold text-[#DC2626] text-base">{item.stock}</span>
                                                <span className="text-xs text-[#6B7280] block">Limit {item.min_stock}</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Top 10 selling products table */}
                <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#E2E5EA] shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 border-b border-[#E2E5EA] pb-4">
                        <h2 className="text-xl font-bold text-[#1A1D23]">Top 10 Barang Terlaris</h2>
                        
                        <div className="flex gap-2">
                            <button
                                onClick={handleExportExcel}
                                className="px-4 py-2 bg-[#16A34A] hover:bg-[#16A34A]/90 text-white rounded-lg text-sm font-bold transition flex items-center gap-1.5 shadow cursor-pointer"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Ekspor Excel
                            </button>
                            <button
                                onClick={handleExportPdf}
                                className="px-4 py-2 bg-[#DC2626] hover:bg-[#DC2626]/90 text-white rounded-lg text-sm font-bold transition flex items-center gap-1.5 shadow cursor-pointer"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Laba / Rugi PDF
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm text-[#6B7280]">
                            <thead className="bg-[#F5F6F8] text-xs uppercase text-[#1A1D23] font-bold">
                                <tr>
                                    <th scope="col" className="px-6 py-4 rounded-l-lg">Rank</th>
                                    <th scope="col" className="px-6 py-4">Barcode</th>
                                    <th scope="col" className="px-6 py-4">Nama Barang</th>
                                    <th scope="col" className="px-6 py-4 text-center">Jumlah Terjual</th>
                                    <th scope="col" className="px-6 py-4 text-right rounded-r-lg">Total Omset</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E5EA]">
                                {topProducts.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-[#6B7280] font-semibold">
                                            Belum ada data transaksi penjualan.
                                        </td>
                                    </tr>
                                ) : (
                                    topProducts.map((p, idx) => (
                                        <tr key={idx} className="hover:bg-[#F5F6F8]/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-[#1A1D23]">
                                                {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                                            </td>
                                            <td className="px-6 py-4 font-mono text-xs text-[#1A1D23]">{p.barcode}</td>
                                            <td className="px-6 py-4 font-bold text-[#1A1D23]">{p.name}</td>
                                            <td className="px-6 py-4 text-center font-bold text-[#2563EB]">{p.quantity} unit</td>
                                            <td className="px-6 py-4 text-right font-black text-[#1A1D23]">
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
        </OwnerLayout>
    );
}
