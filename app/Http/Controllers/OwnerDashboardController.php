<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\BranchProductStock;
use App\Exports\TransactionsExport;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class OwnerDashboardController extends Controller
{
    public function index(Request $request)
    {
        abort_if(!auth()->user()->hasRole('owner'), 403, 'Akses ditolak. Khusus Owner.');

        $branchId = $request->input('branch_id');
        $startDate = $request->input('start_date', Carbon::now()->subDays(30)->format('Y-m-d'));
        $endDate = $request->input('end_date', Carbon::now()->format('Y-m-d'));

        // Base Query
        $transQuery = Transaction::query();
        if ($branchId) {
            $transQuery->where('branch_id', $branchId);
        }

        // 1. Overall Metrics
        $totalTransactions = (clone $transQuery)->count();
        $totalRevenue = (clone $transQuery)->sum('total_amount');

        // Total HPP and Profit
        $profitQuery = TransactionItem::whereHas('transaction', function ($q) use ($branchId) {
            if ($branchId) {
                $q->where('branch_id', $branchId);
            }
        });
        
        $totalHpp = $profitQuery->sum(DB::raw('hpp * quantity'));
        $totalProfit = $totalRevenue - $totalHpp;

        // Daily & Monthly Revenue
        $todayRevenue = (clone $transQuery)->whereDate('created_at', Carbon::today())->sum('total_amount');
        $thisMonthRevenue = (clone $transQuery)->whereMonth('created_at', Carbon::now()->month)
                                               ->whereYear('created_at', Carbon::now()->year)
                                               ->sum('total_amount');

        // 2. Sales Trend (Chart Data)
        // Group by date
        $chartQuery = Transaction::select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('SUM(total_amount) as revenue')
        );
        if ($branchId) {
            $chartQuery->where('branch_id', $branchId);
        }
        $chartData = $chartQuery->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
                                ->groupBy('date')
                                ->orderBy('date')
                                ->get();

        // 3. Top 10 Best Selling Products
        $topProductsQuery = TransactionItem::select(
            'product_id',
            DB::raw('SUM(quantity) as total_qty'),
            DB::raw('SUM(subtotal) as total_sales')
        )->with('product');

        if ($branchId) {
            $topProductsQuery->whereHas('transaction', function ($q) use ($branchId) {
                $q->where('branch_id', $branchId);
            });
        }

        $topProducts = $topProductsQuery->groupBy('product_id')
                                        ->orderBy('total_qty', 'desc')
                                        ->take(10)
                                        ->get()
                                        ->map(function ($item) {
                                            return [
                                                'name' => $item->product ? $item->product->name : 'Unknown Product',
                                                'barcode' => $item->product ? $item->product->barcode : '-',
                                                'quantity' => (int) $item->total_qty,
                                                'sales' => (float) $item->total_sales,
                                            ];
                                        });

        // 4. Low Stock Alerts
        $lowStockQuery = BranchProductStock::with(['product', 'branch'])->whereRaw('stock <= min_stock');
        if ($branchId) {
            $lowStockQuery->where('branch_id', $branchId);
        }
        $lowStockItems = $lowStockQuery->get()->map(function ($stock) {
            return [
                'branch_name' => $stock->branch->name,
                'product_name' => $stock->product->name,
                'barcode' => $stock->product->barcode,
                'stock' => $stock->stock,
                'min_stock' => $stock->min_stock,
            ];
        });

        $branches = Branch::all();

        return Inertia::render('Owner/Dashboard', [
            'metrics' => [
                'total_transactions' => $totalTransactions,
                'total_revenue' => (float)$totalRevenue,
                'total_profit' => (float)$totalProfit,
                'today_revenue' => (float)$todayRevenue,
                'this_month_revenue' => (float)$thisMonthRevenue,
            ],
            'chartData' => $chartData,
            'topProducts' => $topProducts,
            'lowStockItems' => $lowStockItems,
            'branches' => $branches,
            'filters' => [
                'branch_id' => $branchId,
                'start_date' => $startDate,
                'end_date' => $endDate,
            ]
        ]);
    }

    public function exportExcel(Request $request)
    {
        abort_if(!auth()->user()->hasRole('owner'), 403, 'Akses ditolak. Khusus Owner.');

        $branchId = $request->input('branch_id');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        return Excel::download(
            new TransactionsExport($branchId, $startDate, $endDate),
            'laporan_transaksi_' . date('Ymd_His') . '.xlsx'
        );
    }

    public function exportPdf(Request $request)
    {
        abort_if(!auth()->user()->hasRole('owner'), 403, 'Akses ditolak. Khusus Owner.');

        $branchId = $request->input('branch_id');
        $startDate = $request->input('start_date', Carbon::now()->subDays(30)->format('Y-m-d'));
        $endDate = $request->input('end_date', Carbon::now()->format('Y-m-d'));

        $branchName = 'Semua Cabang';
        if ($branchId) {
            $branch = Branch::find($branchId);
            $branchName = $branch ? $branch->name : 'Semua Cabang';
        }

        // Query Transactions
        $query = Transaction::with(['branch', 'user', 'items.product']);
        if ($branchId) {
            $query->where('branch_id', $branchId);
        }
        $transactions = $query->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
                              ->latest()
                              ->get();

        $totalRevenue = $transactions->sum('total_amount');
        
        // Calculate Cost of Goods Sold (COGS) / HPP and Profit
        $totalHpp = 0;
        foreach ($transactions as $t) {
            foreach ($t->items as $item) {
                $totalHpp += ($item->hpp * $item->quantity);
            }
        }
        $totalProfit = $totalRevenue - $totalHpp;

        $pdf = Pdf::loadView('reports.laba_rugi', [
            'transactions' => $transactions,
            'totalRevenue' => $totalRevenue,
            'totalHpp' => $totalHpp,
            'totalProfit' => $totalProfit,
            'branchName' => $branchName,
            'startDate' => $startDate,
            'endDate' => $endDate,
            'generatedAt' => Carbon::now()->format('d-m-Y H:i:s')
        ]);

        return $pdf->download('laporan_laba_rugi_' . date('Ymd_His') . '.pdf');
    }
}
