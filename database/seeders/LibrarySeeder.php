<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\Category;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class LibrarySeeder extends Seeder
{
    public function run(): void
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
        ];

        foreach ($books as $book) {
            $category = $book['category'];
            unset($book['category']);

            Book::updateOrCreate(
                ['title' => $book['title'], 'author' => $book['author']],
                [...$book, 'category_id' => $categories[$category]->id, 'is_active' => true],
            );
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
