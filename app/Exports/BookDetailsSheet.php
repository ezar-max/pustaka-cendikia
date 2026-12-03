<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;

class BookDetailsSheet implements FromArray, ShouldAutoSize, WithHeadings, WithTitle
{
    /**
     * @param  list<array{period: string, title: string, category: string, type: string, count: int}>  $rows
     */
    public function __construct(private readonly array $rows) {}

    public function array(): array
    {
        return array_map(
            fn (array $row): array => [$row['period'], $row['title'], $row['category'], $row['type'], $row['count']],
            $this->rows,
        );
    }

    public function headings(): array
    {
        return ['Periode', 'Judul', 'Kategori', 'Jenis', 'Jumlah'];
    }

    public function title(): string
    {
        return 'Detail Buku';
    }
}
