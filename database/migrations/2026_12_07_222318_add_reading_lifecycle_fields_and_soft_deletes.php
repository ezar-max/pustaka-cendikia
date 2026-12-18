<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('reading_progress', function (Blueprint $table): void {
            $table->timestamp('started_at')->nullable()->after('last_page');
            $table->timestamp('last_read_at')->nullable()->after('started_at');
            $table->timestamp('completed_at')->nullable()->after('last_read_at');
            $table->index(['completed_at', 'last_read_at'], 'reading_progress_status_last_read_index');
        });

        DB::table('reading_progress')
            ->whereNull('started_at')
            ->update(['started_at' => DB::raw('created_at')]);

        DB::table('reading_progress')
            ->whereNull('last_read_at')
            ->update(['last_read_at' => DB::raw('updated_at')]);

        Schema::table('books', function (Blueprint $table): void {
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('books', function (Blueprint $table): void {
            $table->dropSoftDeletes();
        });

        Schema::table('reading_progress', function (Blueprint $table): void {
            $table->dropIndex('reading_progress_status_last_read_index');
            $table->dropColumn(['started_at', 'last_read_at', 'completed_at']);
        });
    }
};
