<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\Product;
use App\Models\Shift;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\BranchProductStock;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class POSController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $branchId = session('active_branch_id');

        if (!$branchId) {
            return redirect()->route('attendance.lockscreen')->withErrors(['pin' => 'Silakan pilih cabang dan masukkan PIN.']);
        }

        // Cashiers must have an active shift to access POS
        $activeShift = Shift::where('user_id', $user->id)
            ->where('branch_id', $branchId)
            ->whereNull('clock_out')
            ->first();

        if (!$activeShift && !$user->hasRole('owner')) {
            return redirect()->route('attendance.status')->withErrors(['error' => 'Anda harus melakukan Clock-in sebelum mengakses kasir.']);
        }

        $branch = Branch::find($branchId);
        
        // Fetch all products with stocks for the active branch
        $products = Product::whereHas('stocks', function ($q) use ($branchId) {
            $q->where('branch_id', $branchId);
        })->with(['stocks' => function ($q) use ($branchId) {
            $q->where('branch_id', $branchId);
        }])->get()->map(function ($product) {
            $branchStock = $product->stocks->first();
            return [
                'id' => $product->id,
                'barcode' => $product->barcode,
                'name' => $product->name,
                'price' => (float) $product->price,
                'hpp' => (float) $product->hpp,
                'stock' => $branchStock ? $branchStock->stock : 0,
                'min_stock' => $branchStock ? $branchStock->min_stock : 5,
            ];
        });

        return Inertia::render('POS/Index', [
            'branch' => $branch,
            'products' => $products,
            'activeShift' => $activeShift,
        ]);
    }

    public function checkout(Request $request)
    {
        $user = Auth::user();
        $branchId = session('active_branch_id');

        if (!$branchId) {
            return response()->json(['error' => 'Cabang tidak terdeteksi.'], 422);
        }

        $activeShift = Shift::where('user_id', $user->id)
            ->where('branch_id', $branchId)
            ->whereNull('clock_out')
            ->first();

        if (!$activeShift && !$user->hasRole('owner')) {
            return response()->json(['error' => 'Shift aktif tidak ditemukan. Silakan Clock-in terlebih dahulu.'], 422);
        }

        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'paid_amount' => 'required|numeric|min:0',
        ]);

        $totalAmount = 0;
        $itemsToProcess = [];

        // Begin atomic database transaction to prevent race conditions
        try {
            $transactionResult = DB::transaction(function () use ($validated, $branchId, $user, $activeShift) {
                // Generate Invoice Number
                $timestamp = date('YmdHis');
                $random = rand(1000, 9999);
                $invoiceNumber = "INV-{$branchId}-{$timestamp}-{$random}";

                $transaction = Transaction::create([
                    'branch_id' => $branchId,
                    'user_id' => $user->id,
                    'shift_id' => $activeShift ? $activeShift->id : null,
                    'invoice_number' => $invoiceNumber,
                    'total_amount' => 0.00, // will update later
                    'paid_amount' => $validated['paid_amount'],
                    'change_amount' => 0.00, // will update later
                ]);

                $totalSum = 0;

                foreach ($validated['items'] as $itemInput) {
                    $product = Product::findOrFail($itemInput['id']);
                    $qty = $itemInput['quantity'];

                    // Lock and check stock
                    $branchStock = BranchProductStock::where('branch_id', $branchId)
                        ->where('product_id', $product->id)
                        ->lockForUpdate()
                        ->first();

                    if (!$branchStock || $branchStock->stock < $qty) {
                        throw new \Exception("Stok tidak mencukupi untuk barang: {$product->name}. Stok tersedia: " . ($branchStock ? $branchStock->stock : 0));
                    }

                    // Deduct stock
                    $branchStock->stock -= $qty;
                    $branchStock->save();

                    // Record stock movement
                    StockMovement::create([
                        'branch_id' => $branchId,
                        'product_id' => $product->id,
                        'type' => 'out',
                        'quantity' => $qty,
                        'notes' => "Penjualan Kasir - Invoice #{$invoiceNumber}",
                    ]);

                    // Calculate item totals
                    $subtotal = $product->price * $qty;
                    $totalSum += $subtotal;

                    TransactionItem::create([
                        'transaction_id' => $transaction->id,
                        'product_id' => $product->id,
                        'quantity' => $qty,
                        'price' => $product->price,
                        'hpp' => $product->hpp,
                        'subtotal' => $subtotal,
                    ]);
                }

                $changeAmount = $validated['paid_amount'] - $totalSum;

                if ($changeAmount < 0) {
                    throw new \Exception("Uang pembayaran kurang dari total belanja.");
                }

                // Update transaction totals
                $transaction->update([
                    'total_amount' => $totalSum,
                    'change_amount' => $changeAmount,
                ]);

                // Load relationships for printing receipt
                return $transaction->load(['items.product', 'branch', 'user']);
            });

            return response()->json([
                'success' => true,
                'message' => 'Transaksi berhasil.',
                'transaction' => $transactionResult
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 422);
        }
    }
}
