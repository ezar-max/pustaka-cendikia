<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Worksheet\Table;
use PhpOffice\PhpSpreadsheet\Worksheet\Table\TableStyle;

class BookDetailsSheet implements FromArray, ShouldAutoSize, WithEvents, WithHeadings, WithTitle
{
    /**
     * @param  list<array{title: string, readers: int, started: int, currentlyReading: int, completed: int}>  $rows
     */
    public function __construct(private readonly array $rows) {}

    public function array(): array
    {
        return array_map(
            fn (array $row, int $index): array => [
                $index + 1,
                $row['title'],
                $row['readers'],
                $row['started'],
                $row['currentlyReading'],
                $row['completed'],
            ],
            $this->rows,
            array_keys($this->rows),
        );
    }

    public function headings(): array
    {
        return ['No.', 'Judul buku', 'Jumlah pembaca', 'Mulai membaca', 'Sedang dibaca', 'Selesai membaca'];
    }

    public function title(): string
    {
        return 'Detail Buku';
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => static function (AfterSheet $event): void {
                $worksheet = $event->sheet->getDelegate();
                $lastRow = $worksheet->getHighestRow();

                if ($lastRow > 1) {
                    $table = new Table("A1:F{$lastRow}", 'TabelAktivitasBuku');
                    $table->getStyle()
                        ->setTheme(TableStyle::TABLE_STYLE_MEDIUM2)
                        ->setShowRowStripes(true);
                    $worksheet->addTable($table);
                }

                $worksheet->getStyle("A1:F{$lastRow}")->getBorders()->applyFromArray([
                    'allBorders' => [
                        'borderStyle' => Border::BORDER_THIN,
                        'color' => ['rgb' => 'CBD5E1'],
                    ],
                ]);
                $worksheet->freezePane('A2');
            },
        ];
    }
}
