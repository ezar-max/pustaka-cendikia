<?php

namespace App\Services;

use App\Models\Book;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class BookCoverImageOptimizer
{
    /**
     * @return array<int, array{path: string, width: int}>
     */
    public function optimize(string $coverPath): array
    {
        if (! extension_loaded('gd') || ! function_exists('imagewebp')) {
            Log::warning('Book cover WebP optimization skipped because GD WebP support is unavailable.', [
                'cover_path' => $coverPath,
            ]);

            return [];
        }

        $disk = Storage::disk('public');

        if (! $disk->exists($coverPath)) {
            Log::warning('Book cover WebP optimization skipped because the source file is missing.', [
                'cover_path' => $coverPath,
            ]);

            return [];
        }

        $sourceContents = $disk->get($coverPath);
        $dimensions = getimagesizefromstring($sourceContents);

        if ($dimensions === false || $dimensions[0] < 1 || $dimensions[1] < 1) {
            Log::warning('Book cover WebP optimization skipped because the source image is invalid.', [
                'cover_path' => $coverPath,
            ]);

            return [];
        }

        $sourceImage = @imagecreatefromstring($sourceContents);

        if ($sourceImage === false) {
            Log::warning('Book cover WebP optimization skipped because GD could not decode the source image.', [
                'cover_path' => $coverPath,
            ]);

            return [];
        }

        $sourceWidth = imagesx($sourceImage);
        $sourceHeight = imagesy($sourceImage);
        $widths = array_values(array_unique([
            min(320, $sourceWidth),
            min(640, $sourceWidth),
        ]));
        sort($widths, SORT_NUMERIC);
        $optimizedVariants = [];

        try {
            foreach ($widths as $width) {
                $height = max(1, (int) round($sourceHeight * ($width / $sourceWidth)));
                $optimizedImage = imagecreatetruecolor($width, $height);

                if ($optimizedImage === false) {
                    Log::warning('Book cover WebP optimization could not allocate a resized image.', [
                        'cover_path' => $coverPath,
                        'width' => $width,
                    ]);

                    continue;
                }

                try {
                    imagealphablending($optimizedImage, false);
                    imagesavealpha($optimizedImage, true);
                    $transparent = imagecolorallocatealpha($optimizedImage, 0, 0, 0, 127);
                    imagefilledrectangle($optimizedImage, 0, 0, $width, $height, $transparent);

                    if (! imagecopyresampled(
                        $optimizedImage,
                        $sourceImage,
                        0,
                        0,
                        0,
                        0,
                        $width,
                        $height,
                        $sourceWidth,
                        $sourceHeight,
                    )) {
                        Log::warning('Book cover WebP optimization could not resize the source image.', [
                            'cover_path' => $coverPath,
                            'width' => $width,
                        ]);

                        continue;
                    }

                    ob_start();
                    $encoded = imagewebp($optimizedImage, null, 80);
                    $optimizedContents = ob_get_clean();

                    if (! $encoded || ! is_string($optimizedContents)) {
                        Log::warning('Book cover WebP optimization could not encode a resized image.', [
                            'cover_path' => $coverPath,
                            'width' => $width,
                        ]);

                        continue;
                    }

                    $variantPath = Book::coverVariantPath($coverPath, $width);

                    if (! $disk->put($variantPath, $optimizedContents)) {
                        Log::warning('Book cover WebP optimization could not write a resized image.', [
                            'cover_path' => $coverPath,
                            'variant_path' => $variantPath,
                        ]);

                        continue;
                    }

                    $optimizedVariants[] = [
                        'path' => $variantPath,
                        'width' => $width,
                    ];
                } finally {
                    imagedestroy($optimizedImage);
                }
            }
        } finally {
            imagedestroy($sourceImage);
        }

        return $optimizedVariants;
    }

    public function deleteVariants(string $coverPath): void
    {
        $disk = Storage::disk('public');
        $widths = [320, 640];

        if ($disk->exists($coverPath)) {
            $dimensions = getimagesizefromstring($disk->get($coverPath));

            if ($dimensions !== false && $dimensions[0] > 0) {
                $widths[] = min(320, $dimensions[0]);
                $widths[] = min(640, $dimensions[0]);
            }
        }

        $variantPaths = array_map(
            fn (int $width): string => Book::coverVariantPath($coverPath, $width),
            array_unique($widths),
        );

        $disk->delete($variantPaths);
    }
}
