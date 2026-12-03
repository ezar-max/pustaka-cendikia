<?php

namespace App\Services;

use App\Models\ReadingLog;
use Illuminate\Support\Carbon;

class StatisticsService
{
    /**
     * @param  array{mode: string, from: string, to: string, category?: int|null, type?: string|null}  $filters
     * @return array{summary: list<array{period: string, ebook: int, fisik: int, total: int}>, details: list<array{period: string, title: string, category: string, type: string, count: int}>}
     */
    public function report(array $filters): array
    {
        $from = Carbon::parse($filters['from'])->startOfDay();
        $to = Carbon::parse($filters['to'])->startOfDay();
        $mode = $filters['mode'];

        $startPeriod = $this->periodDate($from, $mode);
        $endPeriod = $this->periodDate($to, $mode);
        $summary = [];

        $period = $startPeriod->copy();
        while ($period->lte($endPeriod)) {
            $key = $this->periodKey($period, $mode);
            $summary[$key] = [
                'period' => $key,
                'ebook' => 0,
                'fisik' => 0,
                'total' => 0,
            ];

            match ($mode) {
                'mingguan' => $period->addWeek(),
                'bulanan' => $period->addMonth(),
                default => $period->addDay(),
            };
        }

        $logs = ReadingLog::query()
            ->with('book.category:id,name')
            ->whereDate('read_date', '>=', $from->toDateString())
            ->whereDate('read_date', '<=', $to->toDateString())
            ->when($filters['category'] ?? null, fn ($query, int $category) => $query->whereHas(
                'book',
                fn ($books) => $books->where('category_id', $category),
            ))
            ->when($filters['type'] ?? null, fn ($query, string $type) => $query->whereHas(
                'book',
                fn ($books) => $books->where('type', $type),
            ))
            ->get();

        $details = [];

        foreach ($logs as $log) {
            $date = Carbon::parse($log->read_date);
            $period = $this->periodKey($this->periodDate($date, $mode), $mode);
            $summary[$period][$log->source]++;
            $summary[$period]['total']++;

            $detailKey = $period.'|'.$log->book_id;
            if (! isset($details[$detailKey])) {
                $details[$detailKey] = [
                    'period' => $period,
                    'title' => $log->book->title,
                    'category' => $log->book->category->name,
                    'type' => $log->book->type,
                    'count' => 0,
                ];
            }

            $details[$detailKey]['count']++;
        }

        return [
            'summary' => array_values($summary),
            'details' => array_values($details),
        ];
    }

    private function periodDate(Carbon $date, string $mode): Carbon
    {
        return match ($mode) {
            'mingguan' => $date->copy()->startOfWeek(Carbon::MONDAY),
            'bulanan' => $date->copy()->startOfMonth(),
            default => $date->copy()->startOfDay(),
        };
    }

    private function periodKey(Carbon $date, string $mode): string
    {
        return match ($mode) {
            'bulanan' => $date->format('Y-m'),
            default => $date->toDateString(),
        };
    }
}
