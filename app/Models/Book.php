<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class Book extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'category_id',
        'type',
        'title',
        'author',
        'publisher',
        'year',
        'isbn',
        'description',
        'cover_path',
        'pdf_path',
        'stock_total',
        'stock_available',
        'shelf_location',
        'file_path',
        'page_count',
        'total_pages',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'stock_total' => 'integer',
            'stock_available' => 'integer',
            'page_count' => 'integer',
            'total_pages' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::deleted(function (Book $book): void {
            $bookId = $book->getKey();
            $pdfPaths = array_values(array_unique(array_filter([
                $book->pdf_path,
                $book->file_path,
            ])));

            // Hapus berkas setelah transaksi penghapusan berhasil dikomit.
            DB::afterCommit(function () use ($bookId, $pdfPaths): void {
                Storage::disk('local')->delete($pdfPaths);
                Storage::disk('local')->deleteDirectory("books/{$bookId}/pages");
            });
        });
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function readingLogs(): HasMany
    {
        return $this->hasMany(ReadingLog::class);
    }

    public function readingProgress(): HasMany
    {
        return $this->hasMany(ReadingProgress::class);
    }

    public function readingNotes(): HasMany
    {
        return $this->hasMany(ReadingNote::class);
    }

    public function favorites(): HasMany
    {
        return $this->hasMany(Favorite::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function loans(): HasMany
    {
        return $this->hasMany(Loan::class);
    }

    public function scopeReadable(Builder $query): Builder
    {
        return $query
            ->where('is_active', true)
            ->where('type', 'ebook')
            ->where(function (Builder $query): void {
                $query->whereNotNull('pdf_path')
                    ->orWhereNotNull('file_path');
            });
    }

    /**
     * @return array{url: ?string, srcSet: ?string}
     */
    public function coverImage(): array
    {
        if ($this->cover_path === null) {
            return ['url' => null, 'srcSet' => null];
        }

        $disk = Storage::disk('public');
        $widths = [320, 640];
        $defaultVariantsExist = $disk->exists(self::coverVariantPath($this->cover_path, 320))
            && $disk->exists(self::coverVariantPath($this->cover_path, 640));

        if (! $defaultVariantsExist && $disk->exists($this->cover_path)) {
            $dimensions = getimagesizefromstring($disk->get($this->cover_path));

            if ($dimensions !== false && $dimensions[0] > 0) {
                $widths[] = min(320, $dimensions[0]);
                $widths[] = min(640, $dimensions[0]);
            }
        }

        $widths = array_values(array_unique($widths));
        sort($widths, SORT_NUMERIC);
        $variants = [];

        foreach ($widths as $width) {
            $path = self::coverVariantPath($this->cover_path, $width);

            if ($disk->exists($path)) {
                $variants[] = [
                    'path' => $path,
                    'width' => $width,
                ];
            }
        }

        $largestVariant = end($variants);

        return [
            'url' => $largestVariant !== false
                ? '/storage/'.$largestVariant['path']
                : '/storage/'.$this->cover_path,
            'srcSet' => $variants === []
                ? null
                : implode(', ', array_map(
                    fn (array $variant): string => '/storage/'.$variant['path'].' '.$variant['width'].'w',
                    $variants,
                )),
        ];
    }

    /**
     * @return list<string>
     */
    public function getPageUrlsAttribute(): array
    {
        $disk = Storage::disk('local');
        $directory = "books/{$this->getKey()}/pages";
        $paths = array_values(array_filter(
            $disk->files($directory),
            fn (string $path): bool => strtolower(pathinfo($path, PATHINFO_EXTENSION)) === 'jpg',
        ));

        sort($paths, SORT_NATURAL | SORT_FLAG_CASE);

        return array_map(
            fn (string $path): string => route('reader.page', [
                'book' => $this->getKey(),
                'page' => basename($path),
            ], false),
            $paths,
        );
    }

    public static function coverVariantPath(string $coverPath, int $width): string
    {
        $directory = pathinfo($coverPath, PATHINFO_DIRNAME);
        $filename = pathinfo($coverPath, PATHINFO_FILENAME);
        $path = $directory === '.' ? '' : $directory.'/';

        return $path.$filename.'-'.$width.'.webp';
    }
}
