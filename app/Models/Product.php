<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = ['barcode', 'name', 'hpp', 'price'];

    public function branches(): BelongsToMany
    {
        return $this->belongsToMany(Branch::class, 'branch_product_stocks')
                    ->withPivot('stock', 'min_stock')
                    ->withTimestamps();
    }

    public function stocks(): HasMany
    {
        return $this->hasMany(BranchProductStock::class);
    }

    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    public function transactionItems(): HasMany
    {
        return $this->hasMany(TransactionItem::class);
    }
}
