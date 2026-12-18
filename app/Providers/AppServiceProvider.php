<?php

namespace App\Providers;

use App\Models\Book;
use App\Models\Category;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Book::saved(fn () => Cache::forget('home.catalog'));
        Book::deleted(fn () => Cache::forget('home.catalog'));
        Category::saved(fn () => Cache::forget('home.catalog'));
        Category::deleted(fn () => Cache::forget('home.catalog'));
    }
}
