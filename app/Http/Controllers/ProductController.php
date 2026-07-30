<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Branch;
use App\Models\BranchProductStock;
use App\Imports\ProductsImport;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    public function __construct()
    {
        $this->middleware(function ($request, $next) {
            abort_if(!auth()->user()->hasRole('owner'), 403, 'Akses ditolak. Khusus Owner.');
            return $next($request);
        });
    }

    public function index(Request $request)
    {
        $search = $request->input('search');
        $branchId = $request->input('branch_id');
        $lowStockOnly = $request->boolean('low_stock');

        $query = Product::with(['stocks.branch']);

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('barcode', 'like', "%{$search}%");
            });
        }

        if ($branchId) {
            $query->whereHas('stocks', function ($q) use ($branchId, $lowStockOnly) {
                $q->where('branch_id', $branchId);
                if ($lowStockOnly) {
                    $q->whereRaw('stock <= min_stock');
                }
            });
        } elseif ($lowStockOnly) {
            $query->whereHas('stocks', function ($q) {
                $q->whereRaw('stock <= min_stock');
            });
        }

        $products = $query->latest()->paginate(10)->withQueryString();
        $branches = Branch::all();

        return Inertia::render('Inventory/Index', [
            'products' => $products,
            'branches' => $branches,
            'filters' => [
                'search' => $search,
                'branch_id' => $branchId,
                'low_stock' => $lowStockOnly,
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'barcode' => 'required|string|unique:products,barcode',
            'name' => 'required|string|max:255',
            'hpp' => 'required|numeric|min:0',
            'price' => 'required|numeric|min:0',
            'stocks' => 'nullable|array',
            'stocks.*.branch_id' => 'required|exists:branches,id',
            'stocks.*.stock' => 'required|integer|min:0',
            'stocks.*.min_stock' => 'required|integer|min:0',
        ]);

        DB::transaction(function () use ($validated) {
            $product = Product::create([
                'barcode' => $validated['barcode'],
                'name' => $validated['name'],
                'hpp' => $validated['hpp'],
                'price' => $validated['price'],
            ]);

            $branches = Branch::all();
            foreach ($branches as $branch) {
                $stockVal = 0;
                $minStockVal = 5;

                if (isset($validated['stocks'])) {
                    foreach ($validated['stocks'] as $sInput) {
                        if ($sInput['branch_id'] == $branch->id) {
                            $stockVal = $sInput['stock'];
                            $minStockVal = $sInput['min_stock'];
                            break;
                        }
                    }
                }

                BranchProductStock::create([
                    'branch_id' => $branch->id,
                    'product_id' => $product->id,
                    'stock' => $stockVal,
                    'min_stock' => $minStockVal,
                ]);
            }
        });

        return redirect()->back()->with('success', 'Produk berhasil ditambahkan.');
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'barcode' => 'required|string|unique:products,barcode,' . $product->id,
            'name' => 'required|string|max:255',
            'hpp' => 'required|numeric|min:0',
            'price' => 'required|numeric|min:0',
            'stocks' => 'required|array',
            'stocks.*.branch_id' => 'required|exists:branches,id',
            'stocks.*.stock' => 'required|integer|min:0',
            'stocks.*.min_stock' => 'required|integer|min:0',
        ]);

        DB::transaction(function () use ($product, $validated) {
            $product->update([
                'barcode' => $validated['barcode'],
                'name' => $validated['name'],
                'hpp' => $validated['hpp'],
                'price' => $validated['price'],
            ]);

            foreach ($validated['stocks'] as $stockInput) {
                BranchProductStock::updateOrCreate(
                    [
                        'branch_id' => $stockInput['branch_id'],
                        'product_id' => $product->id,
                    ],
                    [
                        'stock' => $stockInput['stock'],
                        'min_stock' => $stockInput['min_stock'],
                    ]
                );
            }
        });

        return redirect()->back()->with('success', 'Produk berhasil diperbarui.');
    }

    public function destroy(Product $product)
    {
        $product->delete();
        return redirect()->back()->with('success', 'Produk berhasil dihapus.');
    }

    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv|max:5120',
        ]);

        try {
            Excel::import(new ProductsImport, $request->file('file'));
            return redirect()->back()->with('success', 'Produk berhasil diimpor.');
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['import_error' => $e->getMessage()]);
        }
    }

    public function downloadTemplate()
    {
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="template_import_produk.csv"',
        ];

        $callback = function () {
            $file = fopen('php://output', 'w');
            // Write CSV headers
            fputcsv($file, ['barcode', 'name', 'hpp', 'price']);
            // Write dummy row
            fputcsv($file, ['8999999000111', 'Televisi LED 32 Inch', '1500000', '2000000']);
            fputcsv($file, ['8999999000222', 'Kulkas 2 Pintu', '2500000', '3200000']);
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
