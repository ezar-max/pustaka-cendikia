<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Tambahkan kolom PDF jika belum tersedia. */
    public function up(): void
    {
        if (! Schema::hasColumn('books', 'pdf_path')) {
            Schema::table('books', function (Blueprint $table): void {
                $table->string('pdf_path')->nullable();
            });
        }

        if (! Schema::hasColumn('books', 'total_pages')) {
            Schema::table('books', function (Blueprint $table): void {
                $table->unsignedInteger('total_pages')->default(0);
            });
        }

        if (Schema::hasColumn('books', 'file_path')) {
            DB::table('books')
                ->whereNull('pdf_path')
                ->whereNotNull('file_path')
                ->update(['pdf_path' => DB::raw('file_path')]);
        }

        if (Schema::hasColumn('books', 'page_count')) {
            DB::table('books')
                ->where('total_pages', 0)
                ->update(['total_pages' => DB::raw('COALESCE(page_count, 0)')]);
        }
    }

    /** Hapus kolom yang ditambahkan migration ini. */
    public function down(): void
    {
        if (Schema::hasColumn('books', 'total_pages')) {
            Schema::table('books', function (Blueprint $table): void {
                $table->dropColumn('total_pages');
            });
        }

        if (Schema::hasColumn('books', 'pdf_path')) {
            Schema::table('books', function (Blueprint $table): void {
                $table->dropColumn('pdf_path');
            });
        }
    }
};
