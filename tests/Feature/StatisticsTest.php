<?php

namespace Tests\Feature;

use App\Exports\StatisticsExport;
use App\Models\Book;
use App\Models\Category;
use App\Models\ReadingLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Maatwebsite\Excel\Facades\Excel;
use Tests\TestCase;

class StatisticsTest extends TestCase
{
    use RefreshDatabase;

    public function test_daily_report_includes_empty_periods_and_applies_type_filter(): void
    {
        $this->travelTo(Carbon::parse('2026-12-03 12:00:00'));
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::factory()->create();
        $ebook = Book::factory()->create([
            'category_id' => $category->id,
            'type' => 'ebook',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        $physical = Book::factory()->create(['category_id' => $category->id]);
        $this->createLog($ebook, 'ebook', '2026-12-02');
        $this->createLog($physical, 'fisik', '2026-12-02');

        $this->actingAs($admin)
            ->get('/admin/statistik?mode=harian&from=2026-12-01&to=2026-12-03&type=ebook')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Statistics/Index')
                ->where('report.summary', [
                    ['period' => '2026-12-01', 'ebook' => 0, 'fisik' => 0, 'total' => 0],
                    ['period' => '2026-12-02', 'ebook' => 1, 'fisik' => 0, 'total' => 1],
                    ['period' => '2026-12-03', 'ebook' => 0, 'fisik' => 0, 'total' => 0],
                ])
                ->has('report.details', 1)
                ->where('report.details.0.title', $ebook->title));
    }

    public function test_weekly_and_monthly_reports_group_reading_logs_into_monday_based_periods(): void
    {
        $this->travelTo(Carbon::parse('2026-12-03 12:00:00'));
        $admin = User::factory()->create(['role' => 'admin']);
        $book = Book::factory()->create();
        $this->createLog($book, 'fisik', '2026-12-04');
        $ebook = Book::factory()->create([
            'type' => 'ebook',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        $this->createLog($ebook, 'ebook', '2026-12-08');

        $this->actingAs($admin)
            ->get('/admin/statistik?mode=mingguan&from=2026-12-03&to=2026-12-10')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('report.summary', [
                    ['period' => '2026-11-30', 'ebook' => 0, 'fisik' => 1, 'total' => 1],
                    ['period' => '2026-12-07', 'ebook' => 1, 'fisik' => 0, 'total' => 1],
                ]));

        $this->get('/admin/statistik?mode=bulanan&from=2026-11-28&to=2026-12-10')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('report.summary', [
                    ['period' => '2026-11', 'ebook' => 0, 'fisik' => 0, 'total' => 0],
                    ['period' => '2026-12', 'ebook' => 1, 'fisik' => 1, 'total' => 2],
                ]));
    }

    public function test_excel_download_uses_the_current_filters_and_contains_both_sheets(): void
    {
        $this->travelTo(Carbon::parse('2026-12-03 12:00:00'));
        $admin = User::factory()->create(['role' => 'admin']);
        $book = Book::factory()->create();
        $this->createLog($book, 'fisik', '2026-12-03');
        $this->assertDatabaseHas('reading_logs', [
            'book_id' => $book->id,
            'source' => 'fisik',
        ]);
        Excel::fake();

        $this->actingAs($admin)
            ->get('/admin/statistik/ekspor?mode=harian&from=2026-12-03&to=2026-12-03')
            ->assertOk();

        Excel::assertDownloaded(
            'rekap-pustaka-cendikia-harian-2026-12-03-2026-12-03.xlsx',
            function (StatisticsExport $export): bool {
                [$summary, $details] = $export->sheets();

                $this->assertSame('Rekap', $summary->title());
                $this->assertSame(['Periode', 'Baca ebook', 'Pinjam fisik', 'Total'], $summary->headings());
                $this->assertSame([['2026-12-03', 0, 1, 1]], $summary->array());
                $this->assertSame('Detail Buku', $details->title());
                $this->assertCount(1, $details->array());

                return true;
            },
        );
    }

    public function test_users_cannot_access_administrative_statistics(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/admin/statistik')
            ->assertForbidden();
    }

    private function createLog(Book $book, string $source, string $date): void
    {
        ReadingLog::create([
            'user_id' => User::factory()->create()->id,
            'book_id' => $book->id,
            'source' => $source,
            'read_date' => $date,
        ]);
    }
}
