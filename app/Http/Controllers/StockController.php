<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\StockMovement;
use App\Models\BranchProductStock;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class StockController extends Controller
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
        $branchId = $request->input('branch_id');
        $productId = $request->input('product_id');

        $query = StockMovement::with(['branch', 'product', 'supplier']);

        if ($branchId) {
            $query->where('branch_id', $branchId);
        }

        if ($productId) {
            $query->where('product_id', $productId);
        }

        $movements = $query->latest()->paginate(15)->withQueryString();
        $branches = Branch::all();
        $products = Product::all();
        $suppliers = Supplier::all();

        return Inertia::render('Inventory/StockMovements', [
            'movements' => $movements,
            'branches' => $branches,
            'products' => $products,
            'suppliers' => $suppliers,
            'filters' => [
                'branch_id' => $branchId,
                'product_id' => $productId,
            ]
        ]);
    }

    public function storeEntry(Request $request)
    {
        $validated = $request->validate([
            'branch_id' => 'required|exists:branches,id',
            'product_id' => 'required|exists:products,id',
            'supplier_id' => 'required|exists:suppliers,id',
            'quantity' => 'required|integer|min:1',
            'notes' => 'nullable|string|max:255',
        ]);

        DB::transaction(function () use ($validated) {
            // Register stock movement
            StockMovement::create([
                'branch_id' => $validated['branch_id'],
                'product_id' => $validated['product_id'],
                'supplier_id' => $validated['supplier_id'],
                'type' => 'in',
                'quantity' => $validated['quantity'],
                'notes' => $validated['notes'] ?? 'Barang masuk dari supplier',
            ]);

            // Update branch stock
            $stock = BranchProductStock::firstOrNew([
                'branch_id' => $validated['branch_id'],
                'product_id' => $validated['product_id'],
            ]);

            $stock->stock += $validated['quantity'];
            $stock->save();
        });

        return redirect()->back()->with('success', 'Stok berhasil ditambahkan dari supplier.');
    }
}
