<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

use App\Http\Controllers\OwnerDashboardController;

Route::get('/dashboard', [OwnerDashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

use App\Http\Controllers\ProductController;
use App\Http\Controllers\StockController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\POSController;

Route::get('/lockscreen', [AttendanceController::class, 'showLockscreen'])->name('attendance.lockscreen');
Route::post('/lockscreen', [AttendanceController::class, 'loginWithPin'])->name('attendance.login');

Route::middleware('auth')->group(function () {
    // POS / Kasir
    Route::get('/pos', [POSController::class, 'index'])->name('pos.index');
    Route::post('/pos/checkout', [POSController::class, 'checkout'])->name('pos.checkout');
    Route::get('/attendance', [AttendanceController::class, 'showStatus'])->name('attendance.status');
    Route::post('/attendance/clock-in', [AttendanceController::class, 'clockIn'])->name('attendance.clock-in');
    Route::post('/attendance/clock-out', [AttendanceController::class, 'clockOut'])->name('attendance.clock-out');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Owner Only Routes Group
    Route::middleware(\App\Http\Middleware\EnsureUserIsOwner::class)->group(function () {
        // Products CRUD & Import
        Route::get('/products/template', [ProductController::class, 'downloadTemplate'])->name('products.template');
        Route::post('/products/import', [ProductController::class, 'import'])->name('products.import');
        Route::resource('products', ProductController::class);

        // Stocks
        Route::get('/stocks', [StockController::class, 'index'])->name('stocks.index');
        Route::post('/stocks/entry', [StockController::class, 'storeEntry'])->name('stocks.entry');

        // Dashboard Exports
        Route::get('/dashboard/export/excel', [OwnerDashboardController::class, 'exportExcel'])->name('dashboard.export.excel');
        Route::get('/dashboard/export/pdf', [OwnerDashboardController::class, 'exportPdf'])->name('dashboard.export.pdf');
    });
});

require __DIR__.'/auth.php';
