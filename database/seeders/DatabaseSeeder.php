<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Branch;
use App\Models\Product;
use App\Models\BranchProductStock;
use App\Models\Supplier;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Roles
        $ownerRole = Role::create(['name' => 'owner']);
        $kasirRole = Role::create(['name' => 'kasir']);

        // 2. Create Branches
        $branchA = Branch::create(['name' => 'Cabang A', 'address' => 'Jl. Sudirman No. 12, Jakarta']);
        $branchB = Branch::create(['name' => 'Cabang B', 'address' => 'Jl. Diponegoro No. 45, Bandung']);
        $branchC = Branch::create(['name' => 'Cabang C', 'address' => 'Jl. Pemuda No. 89, Surabaya']);

        // 3. Create Users
        // Owner User
        $owner = User::create([
            'name' => 'Owner Elektronik',
            'email' => 'owner@tokoelektro.com',
            'password' => Hash::make('password'),
            'pin' => null, // Owner doesn't use PIN for standard shifts
        ]);
        $owner->assignRole($ownerRole);

        // Kasir Users
        $kasirA = User::create([
            'name' => 'Kasir Cabang A',
            'email' => 'kasira@tokoelektro.com',
            'password' => Hash::make('password'),
            'pin' => '111111',
        ]);
        $kasirA->assignRole($kasirRole);

        $kasirB = User::create([
            'name' => 'Kasir Cabang B',
            'email' => 'kasirb@tokoelektro.com',
            'password' => Hash::make('password'),
            'pin' => '222222',
        ]);
        $kasirB->assignRole($kasirRole);

        $kasirC = User::create([
            'name' => 'Kasir Cabang C',
            'email' => 'kasirc@tokoelektro.com',
            'password' => Hash::make('password'),
            'pin' => '333333',
        ]);
        $kasirC->assignRole($kasirRole);

        // 4. Create Dummy Supplier
        $supplier = Supplier::create([
            'name' => 'PT. Sinar Jaya Abadi',
            'contact' => '0812-3456-7890',
        ]);

        // 5. Create Dummy Products
        $products = [
            [
                'barcode' => '8999999000111',
                'name' => 'Televisi LED 32 Inch',
                'hpp' => 1500000.00,
                'price' => 2000000.00,
            ],
            [
                'barcode' => '8999999000222',
                'name' => 'Kulkas 2 Pintu',
                'hpp' => 2500000.00,
                'price' => 3200000.00,
            ],
            [
                'barcode' => '8999999000333',
                'name' => 'Mesin Cuci Otomatis',
                'hpp' => 1800000.00,
                'price' => 2400000.00,
            ],
            [
                'barcode' => '8999999000444',
                'name' => 'Air Conditioner 1 PK',
                'hpp' => 2200000.00,
                'price' => 2900000.00,
            ],
            [
                'barcode' => '8999999000555',
                'name' => 'Blender Juicer 2 in 1',
                'hpp' => 250000.00,
                'price' => 380000.00,
            ],
        ];

        foreach ($products as $pData) {
            $product = Product::create($pData);

            // Populate stocks for each branch
            foreach ([$branchA, $branchB, $branchC] as $branch) {
                // Random stock between 2 and 20, min stock set to 5
                BranchProductStock::create([
                    'branch_id' => $branch->id,
                    'product_id' => $product->id,
                    'stock' => rand(2, 20),
                    'min_stock' => 5,
                ]);
            }
        }
    }
}
