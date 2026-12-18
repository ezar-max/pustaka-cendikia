<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\Category;
use App\Models\Setting;
use App\Models\User;
use App\Services\BookCoverImageOptimizer;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class LibrarySeeder extends Seeder
{
    public function run(BookCoverImageOptimizer $coverOptimizer): void
    {
        User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'username' => 'admin',
                'nis' => null,
                'password' => Hash::make('admin123'),
                'role' => 'admin',
                'is_active' => true,
            ],
        );

        $categories = collect([
            'Fiksi',
            'Sains',
            'Sejarah',
            'Pengembangan Diri',
            'Teknologi',
        ])->mapWithKeys(fn (string $name): array => [
            $name => Category::firstOrCreate(
                ['name' => $name],
                ['slug' => Str::slug($name)],
            ),
        ]);

        $books = [
            [
                'category' => 'Fiksi',
                'type' => 'fisik',
                'title' => 'Laut Bercerita',
                'author' => 'Leila S. Chudori',
                'publisher' => 'Kepustakaan Populer Gramedia',
                'year' => 2017,
                'stock_total' => 4,
                'stock_available' => 4,
                'shelf_location' => 'A-01',
            ],
            [
                'category' => 'Sejarah',
                'type' => 'fisik',
                'title' => 'Bumi Manusia',
                'author' => 'Pramoedya Ananta Toer',
                'publisher' => 'Lentera Dipantara',
                'year' => 1980,
                'stock_total' => 3,
                'stock_available' => 3,
                'shelf_location' => 'B-02',
            ],
            [
                'category' => 'Pengembangan Diri',
                'type' => 'ebook',
                'title' => 'Filosofi Teras',
                'author' => 'Henry Manampiring',
                'publisher' => 'Penerbit Buku Kompas',
                'year' => 2018,
                'page_count' => 320,
            ],
            [
                'category' => 'Sains',
                'type' => 'ebook',
                'title' => 'Sapiens',
                'author' => 'Yuval Noah Harari',
                'publisher' => 'Harvill Secker',
                'year' => 2011,
                'page_count' => 498,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'the-web-we-want',
                'title' => 'The Web We Want',
                'author' => 'Tidak diketahui',
                'page_count' => 52,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'temani-anak-berinternet',
                'title' => 'Temani Anak Berinternet',
                'author' => 'Tidak diketahui',
                'page_count' => 42,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'rumus-keren-berinternet',
                'title' => 'Rumus Keren Berinternet',
                'author' => 'Tidak diketahui',
                'page_count' => 82,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'politik-ekonomi-dan-gaya-hidup-era-digital',
                'title' => 'Politik Ekonomi dan Gaya Hidup Era Digital',
                'author' => 'Tidak diketahui',
                'page_count' => 176,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'portofolio-guru-sma-ma',
                'title' => 'Portofolio Guru SMA/MA',
                'author' => 'Tidak diketahui',
                'page_count' => 4,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'pengantar-tata-kelola-internet',
                'title' => 'Pengantar Tata Kelola Internet',
                'author' => 'Tidak diketahui',
                'page_count' => 96,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'pencegahan-kejahatan-seksual-anak',
                'title' => 'Pencegahan Kejahatan Seksual Anak',
                'author' => 'Tidak diketahui',
                'page_count' => 64,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'medsos-advokasi-publik',
                'title' => 'Medsos Advokasi Publik',
                'author' => 'Tidak diketahui',
                'page_count' => 77,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'kiat-bikin-infografis-keren',
                'title' => 'Kiat Bikin Infografis Keren',
                'author' => 'Tidak diketahui',
                'page_count' => 58,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'literasi-digital-keluarga',
                'title' => 'Literasi Digital Keluarga',
                'author' => 'Tidak diketahui',
                'page_count' => 32,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'kewirausahaan-digital',
                'title' => 'Kewirausahaan Digital',
                'author' => 'Tidak diketahui',
                'page_count' => 94,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'kerangka-literasi-digital',
                'title' => 'Kerangka Literasi Digital',
                'author' => 'Tidak diketahui',
                'page_count' => 46,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'keamanan-siber-untuk-e-commerce',
                'title' => 'Keamanan Siber untuk E-Commerce',
                'author' => 'Tidak diketahui',
                'page_count' => 80,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'cyber-security',
                'title' => 'Cyber Security',
                'author' => 'Tidak diketahui',
                'page_count' => 86,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'dampak-medsos-bagi-anak-dan-remaja',
                'title' => 'Dampak Medsos bagi Anak dan Remaja',
                'author' => 'Tidak diketahui',
                'page_count' => 131,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'survey-pengguna-tik',
                'title' => 'Survey Pengguna TIK',
                'author' => 'Tidak diketahui',
                'page_count' => 58,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'isu-isu-masyarakat-digital-kontemporer',
                'title' => 'Isu Isu Masyarakat Digital Kontemporer',
                'author' => 'Tidak diketahui',
                'page_count' => 204,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'internet-sehat',
                'title' => 'Internet Sehat',
                'author' => 'Tidak diketahui',
                'page_count' => 82,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'eksploitasi-seksual-pada-anak-online',
                'title' => 'Eksploitasi Seksual pada Anak Online',
                'author' => 'Tidak diketahui',
                'page_count' => 56,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'cakap-bermedia-sosial',
                'title' => 'Cakap Bermedia Sosial',
                'author' => 'Tidak diketahui',
                'page_count' => 158,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'bikin-keren-karaktermu',
                'title' => 'Bikin Keren Karaktermu',
                'author' => 'Tidak diketahui',
                'page_count' => 109,
            ],
            [
                'category' => 'Teknologi',
                'type' => 'ebook',
                'asset_slug' => 'bijak-bersosmed',
                'title' => 'Bijak Bersosmed',
                'author' => 'Tidak diketahui',
                'page_count' => 32,
            ],
        ];

        foreach ($books as $book) {
            $category = $book['category'];
            $assetSlug = $book['asset_slug'] ?? null;
            unset($book['category']);
            unset($book['asset_slug']);

            if ($assetSlug !== null) {
                $book['file_path'] = "ebooks/{$assetSlug}.pdf";
                $book['cover_path'] = "book-covers/{$assetSlug}.jpg";
            }

            $seededBook = Book::updateOrCreate(
                ['title' => $book['title'], 'author' => $book['author']],
                [...$book, 'category_id' => $categories[$category]->id, 'is_active' => true],
            );

            if ($seededBook->cover_path !== null) {
                $coverOptimizer->optimize($seededBook->cover_path);
            }
        }

        foreach ([
            'max_loans' => '3',
            'loan_days' => '7',
            'max_extend' => '1',
            'pickup_days' => '2',
            'fine_per_day' => '1000',
        ] as $key => $value) {
            Setting::firstOrCreate(['key' => $key], ['value' => $value]);
        }
    }
}
