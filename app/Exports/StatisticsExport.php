<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\Export;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class StatisticsExport implements Export, WithMultipleSheets
{
    /**
     * @param  list<array{period: string, started: int, completed: int, activeReaders: int}>  $summary
     * @param  list<array{title: string, readers: int, started: int, currentlyReading: int, completed: int}>  $details
     */
    public function __construct(
        private readonly array $summary,
        private readonly array $details,
    ) {}

    public function sheets(): array
    {
        return [
            new BookDetailsSheet($this->details),
            new SummarySheet($this->summary),
        ];
    }
}
