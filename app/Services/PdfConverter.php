<?php

namespace App\Services;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Symfony\Component\Process\Exception\ProcessFailedException;
use Symfony\Component\Process\Exception\ProcessStartFailedException;
use Symfony\Component\Process\Exception\ProcessTimedOutException;
use Symfony\Component\Process\ExecutableFinder;
use Symfony\Component\Process\Process;

class PdfConverter
{
    public function toImages(string $pdfPath, int $bookId): int
    {
        $privateDisk = Storage::disk('local');
        $temporaryDirectory = 'pdf-conversions/'.$bookId.'/'.Str::uuid();
        $temporaryPath = $privateDisk->path($temporaryDirectory);
        $outputPrefix = $privateDisk->path($temporaryDirectory.'/page');
        $pagesDirectory = 'books/'.$bookId.'/pages';
        $finalPath = $privateDisk->path($pagesDirectory);
        $backupPath = $privateDisk->path('pdf-conversions/'.$bookId.'/backup-'.Str::uuid());
        $pdfBinary = (string) config('services.pdf.pdftoppm', 'pdftoppm');
        $resolvedPdfBinary = strpbrk($pdfBinary, '/\\') !== false
            ? (is_file($pdfBinary) ? $pdfBinary : null)
            : (new ExecutableFinder)->find($pdfBinary);

        if ($resolvedPdfBinary === null) {
            throw new RuntimeException(
                'Poppler (pdftoppm) tidak ditemukan. Pasang Poppler, tambahkan folder bin ke PATH, atau atur PDFTOPPM_BINARY.',
            );
        }

        // Simpan hasil sementara di disk privat agar file setengah jadi tidak terbuka untuk publik.
        $privateDisk->makeDirectory($temporaryDirectory);

        try {
            $process = new Process([
                $resolvedPdfBinary,
                '-jpeg',
                '-r',
                '100',
                $pdfPath,
                $outputPrefix,
            ]);
            $process->setTimeout(180);

            try {
                $process->mustRun();
            } catch (ProcessStartFailedException $exception) {
                throw new RuntimeException(
                    'Poppler (pdftoppm) tidak ditemukan. Pasang Poppler, tambahkan folder bin ke PATH, atau atur PDFTOPPM_BINARY.',
                    previous: $exception,
                );
            } catch (ProcessFailedException|ProcessTimedOutException $exception) {
                throw new RuntimeException(
                    'Konversi PDF gagal. Pastikan PDF valid dan Poppler (pdftoppm) terpasang.',
                    previous: $exception,
                );
            }

            $images = array_values(array_filter(
                $privateDisk->files($temporaryDirectory),
                fn (string $path): bool => strtolower(pathinfo($path, PATHINFO_EXTENSION)) === 'jpg',
            ));
            sort($images, SORT_NATURAL | SORT_FLAG_CASE);

            if ($images === []) {
                throw new RuntimeException('Konversi PDF tidak menghasilkan gambar halaman.');
            }

            $privateDisk->makeDirectory(dirname($pagesDirectory));
            $backupCreated = false;

            if (is_dir($finalPath)) {
                if (! rename($finalPath, $backupPath)) {
                    throw new RuntimeException('Folder halaman lama tidak dapat diamankan.');
                }

                $backupCreated = true;
            }

            if (! rename($temporaryPath, $finalPath)) {
                if ($backupCreated && ! rename($backupPath, $finalPath)) {
                    throw new RuntimeException('Hasil konversi gagal dipindahkan dan halaman lama tidak dapat dipulihkan.');
                }

                throw new RuntimeException('Hasil konversi tidak dapat dipindahkan ke penyimpanan privat.');
            }

            if ($backupCreated) {
                File::deleteDirectory($backupPath);
            }

            return count($images);
        } finally {
            if (is_dir($temporaryPath)) {
                File::deleteDirectory($temporaryPath);
            }
        }
    }
}
