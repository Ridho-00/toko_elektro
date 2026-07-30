<?php

namespace App\Imports;

use App\Models\Product;
use App\Models\Branch;
use App\Models\BranchProductStock;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Illuminate\Support\Facades\Validator;

class ProductsImport implements ToCollection, WithHeadingRow
{
    public function collection(Collection $rows)
    {
        foreach ($rows as $index => $row) {
            // Helper to get value matching multiple possible keys
            $barcode = $row['barcode'] ?? $row['code'] ?? null;
            $name = $row['name'] ?? $row['nama'] ?? $row['nama_barang'] ?? null;
            $hpp = $row['hpp'] ?? $row['harga_beli'] ?? $row['harga_pokok'] ?? null;
            $price = $row['price'] ?? $row['harga'] ?? $row['harga_jual'] ?? null;

            $data = [
                'barcode' => $barcode,
                'name' => $name,
                'hpp' => $hpp,
                'price' => $price,
            ];

            $validator = Validator::make($data, [
                'barcode' => 'required',
                'name' => 'required|string|max:255',
                'hpp' => 'required|numeric|min:0',
                'price' => 'required|numeric|min:0',
            ]);

            if ($validator->fails()) {
                $line = $index + 2; // +1 for 0-index, +1 for header row
                $errors = implode(', ', $validator->errors()->all());
                throw new \Exception("Error pada baris {$line}: {$errors}");
            }

            // Clean barcode string (sometimes imported as float/int with decimals)
            $cleanBarcode = (string) $barcode;
            if (str_contains($cleanBarcode, '.')) {
                $parts = explode('.', $cleanBarcode);
                if (isset($parts[1]) && $parts[1] == '0') {
                    $cleanBarcode = $parts[0];
                }
            }

            // Update or Create Product
            $product = Product::updateOrCreate(
                ['barcode' => $cleanBarcode],
                [
                    'name' => $name,
                    'hpp' => (float) $hpp,
                    'price' => (float) $price,
                ]
            );

            // Ensure stock record exists for all branches
            $branches = Branch::all();
            foreach ($branches as $branch) {
                BranchProductStock::firstOrCreate(
                    [
                        'branch_id' => $branch->id,
                        'product_id' => $product->id,
                    ],
                    [
                        'stock' => 0,
                        'min_stock' => 5,
                    ]
                );
            }
        }
    }
}
