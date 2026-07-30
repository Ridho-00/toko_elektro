<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Laporan Laba Rugi</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            font-size: 11px;
            color: #333;
            line-height: 1.4;
        }
        .header {
            text-align: center;
            margin-bottom: 25px;
        }
        .header h1 {
            margin: 0;
            font-size: 20px;
            text-transform: uppercase;
            color: #1e3a8a;
        }
        .header p {
            margin: 4px 0 0 0;
            font-size: 12px;
            color: #4b5563;
        }
        .meta-info {
            width: 100%;
            margin-bottom: 20px;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 10px;
        }
        .meta-info td {
            padding: 2px 0;
        }
        .summary-box {
            width: 100%;
            margin-bottom: 25px;
            border-collapse: collapse;
        }
        .summary-box td {
            width: 33.33%;
            padding: 12px;
            border: 1px solid #e5e7eb;
            text-align: center;
        }
        .summary-title {
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            color: #4b5563;
            margin-bottom: 6px;
        }
        .summary-value {
            font-size: 16px;
            font-weight: bold;
            color: #111827;
        }
        .summary-value.profit {
            color: #16a34a;
        }
        .table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
        }
        .table th, .table td {
            padding: 8px 10px;
            text-align: left;
            border-bottom: 1px solid #e5e7eb;
        }
        .table th {
            background-color: #f3f4f6;
            font-weight: bold;
            color: #374151;
            text-transform: uppercase;
            font-size: 9px;
        }
        .table td {
            color: #4b5563;
        }
        .text-right {
            text-align: right !important;
        }
        .font-bold {
            font-weight: bold;
        }
        .footer {
            margin-top: 30px;
            text-align: right;
            font-size: 9px;
            color: #9ca3af;
        }
    </style>
</head>
<body>

    <div class="header">
        <h1>Laporan Laba / Rugi</h1>
        <p>Toko Elektronik Multi-Cabang</p>
    </div>

    <table class="meta-info">
        <tr>
            <td width="15%" class="font-bold">Cabang:</td>
            <td width="45%">{{ $branchName }}</td>
            <td width="15%" class="font-bold">Tanggal Cetak:</td>
            <td width="25%">{{ $generatedAt }}</td>
        </tr>
        <tr>
            <td class="font-bold">Periode:</td>
            <td>{{ date('d-m-Y', strtotime($startDate)) }} s/d {{ date('d-m-Y', strtotime($endDate)) }}</td>
            <td class="font-bold">Status:</td>
            <td style="color: #16a34a; font-weight: bold;">GO-LIVE READY</td>
        </tr>
    </table>

    <table class="summary-box">
        <tr>
            <td>
                <div class="summary-title">Total Pendapatan (Omset)</div>
                <div class="summary-value">Rp {{ number_format($totalRevenue, 2, ',', '.') }}</div>
            </td>
            <td>
                <div class="summary-title">Total HPP (Modal)</div>
                <div class="summary-value" style="color: #dc2626;">Rp {{ number_format($totalHpp, 2, ',', '.') }}</div>
            </td>
            <td>
                <div class="summary-title">Laba Kotor (Gross Profit)</div>
                <div class="summary-value profit">Rp {{ number_format($totalProfit, 2, ',', '.') }}</div>
            </td>
        </tr>
    </table>

    <h3 style="color: #1e3a8a; border-bottom: 2px solid #1e3a8a; padding-bottom: 4px; margin-bottom: 10px;">Rincian Transaksi Penjualan</h3>
    <table class="table">
        <thead>
            <tr>
                <th width="20%">No. Invoice</th>
                <th width="15%">Waktu</th>
                <th width="15%">Cabang</th>
                <th width="15%">Kasir</th>
                <th class="text-right" width="15%">HPP (Modal)</th>
                <th class="text-right" width="20%">Total Jual</th>
            </tr>
        </thead>
        <tbody>
            @forelse($transactions as $t)
                @php
                    $tHpp = 0;
                    foreach($t->items as $item) {
                        $tHpp += ($item->hpp * $item->quantity);
                    }
                @endphp
                <tr>
                    <td class="font-bold">{{ $t->invoice_number }}</td>
                    <td>{{ $t->created_at->format('d-m-Y H:i') }}</td>
                    <td>{{ $t->branch->name }}</td>
                    <td>{{ $t->user->name }}</td>
                    <td class="text-right">Rp {{ number_format($tHpp, 0, ',', '.') }}</td>
                    <td class="text-right font-bold" style="color: #111827;">Rp {{ number_format($t->total_amount, 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" style="text-align: center; padding: 20px; color: #9ca3af;">
                        Tidak ada transaksi pada periode ini.
                    </td>
                </tr>
            @endforelse
            <tr style="background-color: #f9fafb;">
                <td colspan="4" class="font-bold text-right" style="padding-top: 12px; border-top: 2px solid #374151;">TOTAL KESELURUHAN:</td>
                <td class="font-bold text-right" style="padding-top: 12px; border-top: 2px solid #374151; color: #dc2626;">
                    Rp {{ number_format($totalHpp, 0, ',', '.') }}
                </td>
                <td class="font-bold text-right" style="padding-top: 12px; border-top: 2px solid #374151; color: #16a34a; font-size: 12px;">
                    Rp {{ number_format($totalRevenue, 0, ',', '.') }}
                </td>
            </tr>
        </tbody>
    </table>

    <div class="footer">
        * Dokumen ini dibuat otomatis oleh SIM Toko Elektronik.
    </div>

</body>
</html>
