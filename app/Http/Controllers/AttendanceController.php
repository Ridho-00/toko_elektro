<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\User;
use App\Models\Shift;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class AttendanceController extends Controller
{
    public function showLockscreen()
    {
        if (Auth::check()) {
            return redirect()->route('attendance.status');
        }

        $branches = Branch::all();
        return Inertia::render('Auth/PinLogin', [
            'branches' => $branches
        ]);
    }

    public function loginWithPin(Request $request)
    {
        $request->validate([
            'branch_id' => 'required|exists:branches,id',
            'pin' => 'required|string|size:6',
        ]);

        // Find cashier matching PIN
        $cashiers = User::all(); // Load users to check hashed PIN in PHP
        $matchedUser = null;

        foreach ($cashiers as $user) {
            if ($user->pin && Hash::check($request->pin, $user->pin)) {
                $matchedUser = $user;
                break;
            }
        }

        if (!$matchedUser) {
            return redirect()->back()->withErrors(['pin' => 'PIN yang Anda masukkan salah.']);
        }

        // Log the user in
        Auth::login($matchedUser);

        // Save active branch in session
        session(['active_branch_id' => $request->branch_id]);

        return redirect()->route('attendance.status');
    }

    public function showStatus()
    {
        $user = Auth::user();
        $branchId = session('active_branch_id');

        if (!$branchId) {
            // Default to first branch if owner
            if ($user->hasRole('owner')) {
                $branchId = Branch::first()->id ?? 1;
                session(['active_branch_id' => $branchId]);
            } else {
                Auth::logout();
                return redirect()->route('attendance.lockscreen')->withErrors(['pin' => 'Sesi cabang tidak valid. Silakan login kembali.']);
            }
        }

        $branch = Branch::find($branchId);

        // Get active shift
        $activeShift = Shift::where('user_id', $user->id)
            ->where('branch_id', $branchId)
            ->whereNull('clock_out')
            ->first();

        // Get shifts history
        $shiftsHistory = Shift::where('user_id', $user->id)
            ->with('branch')
            ->latest()
            ->take(5)
            ->get();

        return Inertia::render('Auth/AttendanceStatus', [
            'activeShift' => $activeShift,
            'branch' => $branch,
            'shiftsHistory' => $shiftsHistory,
        ]);
    }

    public function clockIn(Request $request)
    {
        $user = Auth::user();
        $branchId = session('active_branch_id');

        if (!$branchId) {
            return redirect()->back()->withErrors(['error' => 'Cabang tidak terdeteksi di sesi Anda.']);
        }

        // Check if already clocked in
        $existing = Shift::where('user_id', $user->id)
            ->where('branch_id', $branchId)
            ->whereNull('clock_out')
            ->first();

        if ($existing) {
            return redirect()->back()->with('error', 'Anda sudah melakukan Clock-in.');
        }

        // Create shift
        Shift::create([
            'user_id' => $user->id,
            'branch_id' => $branchId,
            'clock_in' => now(),
        ]);

        return redirect()->route('dashboard');
    }

    public function clockOut(Request $request)
    {
        $user = Auth::user();
        $branchId = session('active_branch_id');

        $activeShift = Shift::where('user_id', $user->id)
            ->where('branch_id', $branchId)
            ->whereNull('clock_out')
            ->first();

        if ($activeShift) {
            $activeShift->update([
                'clock_out' => now()
            ]);
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('attendance.lockscreen')->with('success', 'Clock-out berhasil. Sampai jumpa!');
    }
}
