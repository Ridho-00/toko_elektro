<?php

namespace App\Exports;

use App\Models\Transaction;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class TransactionsExport implements FromCollection, WithHeadings, WithMapping
{
    protected $branchId;
    protected $startDate;
    protected $endDate;

    public function __construct($branchId = null, $startDate = null, $endDate = null)
    {
        $this->branchId = $branchId;
        $this->startDate = $startDate;
        $this->endDate = $endDate;
    }

    public function collection()
    {
        $query = Transaction::with(['branch', 'user']);

        if ($this->branchId) {
            $query->where('branch_id', $this->branchId);
        }

        if ($this->startDate) {
            $query->whereDate('created_at', '>=', $this->startDate);
        }

        if ($this->endDate) {
            $query->whereDate('created_at', '<=', $this->endDate);
        }

        return $query->latest()->get();
    }

    public function headings(): array
    {
        return [
            'Nomor Invoice',
            'Tanggal',
            'Cabang',
            'Kasir',
            'Total Belanja',
            'Jumlah Bayar',
            'Kembalian'
        ];
    }

    public function map($transaction): array
    {
        return [
            $transaction->invoice_number,
            $transaction->created_at->format('Y-m-d H:i:s'),
            $transaction->branch->name,
            $transaction->user->name,
            (float)$transaction->total_amount,
            (float)$transaction->paid_amount,
            (float)$transaction->change_amount,
        ];
    }
}
