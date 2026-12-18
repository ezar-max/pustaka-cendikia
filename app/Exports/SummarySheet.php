<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;

class SummarySheet implements FromArray, ShouldAutoSize, WithHeadings, WithTitle
{
    /**
     * @param  list<array{period: string, started: int, completed: int, activeReaders: int}>  $rows
     */
    public function __construct(private readonly array $rows) {}

    public function array(): array
    {
        return array_map(
            fn (array $row): array => [$row['period'], $row['started'], $row['completed'], $row['activeReaders']],
            $this->rows,
        );
    }

    public function headings(): array
    {
        return ['Periode', 'Mulai dibaca', 'Selesai dibaca', 'Pembaca aktif'];
    }

    public function title(): string
    {
        return 'Rekap';
    }
}
