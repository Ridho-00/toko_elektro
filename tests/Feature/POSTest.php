<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Branch;
use App\Models\Product;
use App\Models\BranchProductStock;
use App\Models\Shift;
use App\Models\Transaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class POSTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Create roles
        Role::create(['name' => 'owner']);
        $kasirRole = Role::create(['name' => 'kasir']);

        // Create branch
        $this->branch = Branch::create([
            'name' => 'Cabang Test',
            'address' => 'Alamat Test'
        ]);

        // Create cashier user
        $this->cashier = User::create([
            'name' => 'Kasir Test',
            'email' => 'kasirtest@example.com',
            'password' => bcrypt('password'),
            'pin' => '123456'
        ]);
        $this->cashier->assignRole($kasirRole);

        // Create product
        $this->product = Product::create([
            'barcode' => '8991234567890',
            'name' => 'Kipas Angin',
            'hpp' => 100000.00,
            'price' => 150000.00
        ]);

        // Setup stock
        $this->stockRecord = BranchProductStock::create([
            'branch_id' => $this->branch->id,
            'product_id' => $this->product->id,
            'stock' => 10,
            'min_stock' => 3
        ]);
    }

    public function test_cashier_can_checkout_and_stock_is_deducted()
    {
        // Start shift
        $shift = Shift::create([
            'user_id' => $this->cashier->id,
            'branch_id' => $this->branch->id,
            'clock_in' => now(),
        ]);

        // Perform checkout post request
        $response = $this->actingAs($this->cashier)
            ->withSession(['active_branch_id' => $this->branch->id])
            ->postJson(route('pos.checkout'), [
                'items' => [
                    [
                        'id' => $this->product->id,
                        'quantity' => 3
                    ]
                ],
                'paid_amount' => 500000.00
            ]);

        // Assert response
        $response->assertStatus(200)
            ->assertJsonPath('success', true);

        // Assert transaction was recorded
        $this->assertDatabaseHas('transactions', [
            'branch_id' => $this->branch->id,
            'user_id' => $this->cashier->id,
            'total_amount' => 450000.00, // 150000 * 3
            'paid_amount' => 500000.00,
            'change_amount' => 500000.00 - 450000.00
        ]);

        // Assert stock was auto-deducted
        $this->assertEquals(7, $this->stockRecord->fresh()->stock); // 10 - 3

        // Assert stock movement was recorded
        $this->assertDatabaseHas('stock_movements', [
            'branch_id' => $this->branch->id,
            'product_id' => $this->product->id,
            'type' => 'out',
            'quantity' => 3
        ]);
    }

    public function test_checkout_fails_if_stock_is_insufficient()
    {
        // Start shift
        $shift = Shift::create([
            'user_id' => $this->cashier->id,
            'branch_id' => $this->branch->id,
            'clock_in' => now(),
        ]);

        // Try to checkout 12 items while stock is only 10
        $response = $this->actingAs($this->cashier)
            ->withSession(['active_branch_id' => $this->branch->id])
            ->postJson(route('pos.checkout'), [
                'items' => [
                    [
                        'id' => $this->product->id,
                        'quantity' => 12
                    ]
                ],
                'paid_amount' => 2000000.00
            ]);

        // Assert failure due to validation/stock logic
        $response->assertStatus(422)
            ->assertJsonStructure(['error']);

        // Assert stock remains unchanged
        $this->assertEquals(10, $this->stockRecord->fresh()->stock);
    }
}
