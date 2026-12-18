<?php

namespace App\Console\Commands;

use App\Models\Book;
use App\Services\BookCoverImageOptimizer;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Collection;

#[Signature('books:optimize-covers')]
#[Description('Generate responsive WebP variants for stored book covers')]
class OptimizeBookCovers extends Command
{
    public function handle(BookCoverImageOptimizer $optimizer): int
    {
        $optimized = 0;
        $skipped = 0;

        Book::query()
            ->whereNotNull('cover_path')
            ->select(['id', 'cover_path'])
            ->orderBy('id')
            ->chunkById(100, function (Collection $books) use ($optimizer, &$optimized, &$skipped): void {
                foreach ($books as $book) {
                    if ($optimizer->optimize($book->cover_path) === []) {
                        $skipped++;

                        continue;
                    }

                    $optimized++;
                }
            });

        $this->info("Optimized {$optimized} cover(s); skipped {$skipped}.");

        return $skipped === 0 ? self::SUCCESS : self::FAILURE;
    }
}
