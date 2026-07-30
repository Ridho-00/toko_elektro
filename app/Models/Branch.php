<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Branch extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'address'];

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'branch_product_stocks')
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

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function shifts(): HasMany
    {
        return $this->hasMany(Shift::class);
    }
}
