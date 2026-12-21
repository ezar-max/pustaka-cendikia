<?php

namespace Tests\Feature;

use App\Exports\BookDetailsSheet;
use App\Exports\StatisticsExport;
use App\Models\Book;
use App\Models\Category;
use App\Models\ReadingLog;
use App\Models\ReadingProgress;
use App\Models\User;
use App\Services\StatisticsService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Maatwebsite\Excel\Events\AfterSheet;
use Maatwebsite\Excel\Facades\Excel;
use Maatwebsite\Excel\Sheet as ExcelSheet;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Border;
use Tests\TestCase;

class StatisticsTest extends TestCase
{
    use RefreshDatabase;

    public function test_daily_report_includes_empty_periods_and_excludes_legacy_physical_activity(): void
    {
        $this->travelTo(Carbon::parse('2026-12-03 12:00:00'));
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::factory()->create();
        $ebook = Book::factory()->create([
            'category_id' => $category->id,
            'type' => 'ebook',
            'file_path' => 'ebooks/digital.pdf',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        $physical = Book::factory()->create(['category_id' => $category->id]);
        ReadingProgress::query()->create([
            'user_id' => $admin->id,
            'book_id' => $ebook->id,
            'last_page' => 10,
            'started_at' => '2026-12-02 09:00:00',
            'last_read_at' => '2026-12-02 10:00:00',
            'completed_at' => '2026-12-02 10:00:00',
        ]);
        ReadingProgress::query()->create([
            'user_id' => User::factory()->create()->id,
            'book_id' => $ebook->id,
            'last_page' => 5,
            'started_at' => '2026-12-02 11:00:00',
            'last_read_at' => '2026-12-02 11:00:00',
            'completed_at' => null,
        ]);
        $this->createLog($ebook, 'ebook', '2026-12-02');
        $this->createLog($physical, 'fisik', '2026-12-02');

        $this->actingAs($admin)
            ->get("/admin/statistik?mode=harian&from=2026-12-01&to=2026-12-03&category={$category->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Statistics/Index')
                ->where('report.summary', [
                    ['period' => '2026-12-01', 'started' => 0, 'completed' => 0, 'activeReaders' => 0],
                    ['period' => '2026-12-02', 'started' => 2, 'completed' => 1, 'activeReaders' => 1],
                    ['period' => '2026-12-03', 'started' => 0, 'completed' => 0, 'activeReaders' => 0],
                ])
                ->has('report.details', 1)
                ->where('report.details.0.id', $ebook->id)
                ->where('report.details.0.title', $ebook->title)
                ->where('report.details.0.readers', 1)
                ->where('report.details.0.started', 2)
                ->where('report.details.0.currentlyReading', 1)
                ->where('report.details.0.completed', 1)
                ->where('filters.category', $category->id));
    }

    public function test_book_report_opens_a_reader_page_with_only_reader_details(): void
    {
        $this->travelTo(Carbon::parse('2026-12-03 12:00:00'));
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::factory()->create();
        $book = Book::factory()->create([
            'category_id' => $category->id,
            'type' => 'ebook',
            'file_path' => 'ebooks/selected.pdf',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
            'page_count' => 16,
            'total_pages' => 16,
        ]);
        $otherBook = Book::factory()->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/other.pdf',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        $reader = User::factory()->create();
        $otherReader = User::factory()->create();
        ReadingProgress::query()->create([
            'user_id' => $reader->id,
            'book_id' => $book->id,
            'last_page' => 4,
            'started_at' => '2026-12-03 09:00:00',
            'last_read_at' => '2026-12-03 10:00:00',
        ]);
        ReadingProgress::query()->create([
            'user_id' => $otherReader->id,
            'book_id' => $otherBook->id,
            'last_page' => 2,
            'started_at' => '2026-12-03 09:00:00',
            'last_read_at' => '2026-12-03 10:00:00',
        ]);
        ReadingLog::query()->create([
            'user_id' => $reader->id,
            'book_id' => $book->id,
            'source' => 'ebook',
            'read_date' => '2026-12-03',
        ]);

        $this->actingAs($admin)
            ->get("/admin/statistik/{$book->id}/pembaca?mode=harian&from=2026-12-03&to=2026-12-03&category={$category->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Statistics/Readers')
                ->has('readers.data', 1)
                ->where('readers.total', 1)
                ->where('readers.data.0', [
                    'username' => $reader->username,
                    'progressPercent' => 25,
                    'lastReadAt' => '2026-12-03T10:00:00+07:00',
                ]));
    }

    public function test_statistics_reader_page_rejects_books_that_are_not_readable(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $book = Book::factory()->create();

        $this->actingAs($admin)
            ->get("/admin/statistik/{$book->id}/pembaca")
            ->assertNotFound();
    }

    public function test_weekly_and_monthly_reports_group_reading_logs_into_monday_based_periods(): void
    {
        $this->travelTo(Carbon::parse('2026-12-03 12:00:00'));
        $admin = User::factory()->create(['role' => 'admin']);
        $book = Book::factory()->create();
        $this->createLog($book, 'fisik', '2026-12-04');
        $ebook = Book::factory()->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/weekly.pdf',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        ReadingProgress::query()->create([
            'user_id' => $admin->id,
            'book_id' => $ebook->id,
            'last_page' => 20,
            'started_at' => '2026-12-08 09:00:00',
            'last_read_at' => '2026-12-08 10:00:00',
            'completed_at' => '2026-12-08 10:00:00',
        ]);
        $this->createLog($ebook, 'ebook', '2026-12-08');

        $this->actingAs($admin)
            ->get('/admin/statistik?mode=mingguan&from=2026-12-03&to=2026-12-10')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('report.summary', [
                    ['period' => '2026-11-30', 'started' => 0, 'completed' => 0, 'activeReaders' => 0],
                    ['period' => '2026-12-07', 'started' => 1, 'completed' => 1, 'activeReaders' => 1],
                ]));

        $this->get('/admin/statistik?mode=bulanan&from=2026-11-28&to=2026-12-10')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('report.summary', [
                    ['period' => '2026-11', 'started' => 0, 'completed' => 0, 'activeReaders' => 0],
                    ['period' => '2026-12', 'started' => 1, 'completed' => 1, 'activeReaders' => 1],
                ]));
    }

    public function test_excel_download_uses_the_current_filters_and_contains_both_sheets(): void
    {
        $this->travelTo(Carbon::parse('2026-12-03 12:00:00'));
        $admin = User::factory()->create(['role' => 'admin']);
        $book = Book::factory()->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/export.pdf',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        ReadingProgress::query()->create([
            'user_id' => $admin->id,
            'book_id' => $book->id,
            'last_page' => 10,
            'started_at' => '2026-12-03 09:00:00',
            'last_read_at' => '2026-12-03 10:00:00',
            'completed_at' => '2026-12-03 10:00:00',
        ]);
        ReadingLog::query()->create([
            'user_id' => $admin->id,
            'book_id' => $book->id,
            'source' => 'ebook',
            'read_date' => '2026-12-03 00:00:00',
        ]);
        $this->assertDatabaseHas('reading_logs', [
            'user_id' => $admin->id,
            'book_id' => $book->id,
            'source' => 'ebook',
            'read_date' => '2026-12-03 00:00:00',
        ]);
        $report = app(StatisticsService::class)->report([
            'mode' => 'harian',
            'from' => '2026-12-03',
            'to' => '2026-12-03',
        ]);
        $this->assertSame(1, $report['summary'][0]['activeReaders']);
        Excel::fake();

        $this->actingAs($admin)
            ->get('/admin/statistik/ekspor?mode=harian&from=2026-12-03&to=2026-12-03')
            ->assertOk();

        Excel::assertDownloaded(
            'rekap-pustaka-cendikia-harian-2026-12-03-2026-12-03.xlsx',
            function (StatisticsExport $export) use ($book): bool {
                [$details, $summary] = $export->sheets();

                $this->assertSame('Detail Buku', $details->title());
                $this->assertSame(
                    ['No.', 'Judul buku', 'Jumlah pembaca', 'Mulai membaca', 'Sedang dibaca', 'Selesai membaca'],
                    $details->headings(),
                );
                $this->assertSame([[1, $book->title, 1, 1, 0, 1]], $details->array());
                $this->assertSame('Rekap', $summary->title());
                $this->assertSame(['Periode', 'Mulai dibaca', 'Selesai dibaca', 'Pembaca aktif'], $summary->headings());
                $this->assertSame([['2026-12-03', 1, 1, 1]], $summary->array());

                return true;
            },
        );
    }

    public function test_statistics_table_and_excel_sort_books_by_reader_count_descending(): void
    {
        $this->travelTo(Carbon::parse('2026-12-03 12:00:00'));
        $admin = User::factory()->create(['role' => 'admin']);
        $popularBook = Book::factory()->create([
            'type' => 'ebook',
            'title' => 'Zebra paling dibaca',
            'file_path' => 'ebooks/popular.pdf',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        $middleBookA = Book::factory()->create([
            'type' => 'ebook',
            'title' => 'Akun menengah A',
            'file_path' => 'ebooks/middle-a.pdf',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        $middleBookB = Book::factory()->create([
            'type' => 'ebook',
            'title' => 'Akun menengah B',
            'file_path' => 'ebooks/middle-b.pdf',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
        $quietBook = Book::factory()->create([
            'type' => 'ebook',
            'title' => 'Buku paling sepi',
            'file_path' => 'ebooks/quiet.pdf',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);

        foreach ([$popularBook, $popularBook, $popularBook, $middleBookA, $middleBookA, $middleBookB, $middleBookB, $quietBook] as $book) {
            $this->createLog($book, 'ebook', '2026-12-03');
        }

        $expectedDetails = [
            ['id' => $popularBook->id, 'title' => 'Zebra paling dibaca', 'readers' => 3, 'started' => 0, 'currentlyReading' => 0, 'completed' => 0],
            ['id' => $middleBookA->id, 'title' => 'Akun menengah A', 'readers' => 2, 'started' => 0, 'currentlyReading' => 0, 'completed' => 0],
            ['id' => $middleBookB->id, 'title' => 'Akun menengah B', 'readers' => 2, 'started' => 0, 'currentlyReading' => 0, 'completed' => 0],
            ['id' => $quietBook->id, 'title' => 'Buku paling sepi', 'readers' => 1, 'started' => 0, 'currentlyReading' => 0, 'completed' => 0],
        ];

        $this->actingAs($admin)
            ->get('/admin/statistik?mode=harian&from=2026-12-03&to=2026-12-03')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('report.details', $expectedDetails));

        Excel::fake();

        $this->get('/admin/statistik/ekspor?mode=harian&from=2026-12-03&to=2026-12-03')
            ->assertOk();

        Excel::assertDownloaded(
            'rekap-pustaka-cendikia-harian-2026-12-03-2026-12-03.xlsx',
            function (StatisticsExport $export): bool {
                [$details] = $export->sheets();

                $this->assertSame([
                    [1, 'Zebra paling dibaca', 3, 0, 0, 0],
                    [2, 'Akun menengah A', 2, 0, 0, 0],
                    [3, 'Akun menengah B', 2, 0, 0, 0],
                    [4, 'Buku paling sepi', 1, 0, 0, 0],
                ], $details->array());

                return true;
            },
        );
    }

    public function test_excel_book_details_sheet_contains_a_styled_table(): void
    {
        $details = new BookDetailsSheet([
            ['title' => 'Bumi Manusia', 'readers' => 4, 'started' => 3, 'currentlyReading' => 2, 'completed' => 1],
        ]);
        $spreadsheet = new Spreadsheet;
        $worksheet = $spreadsheet->getActiveSheet();
        $worksheet->fromArray($details->headings(), null, 'A1');
        $worksheet->fromArray($details->array(), null, 'A2');
        $event = new AfterSheet(new ExcelSheet($worksheet), new StatisticsExport([], []));

        $details->registerEvents()[AfterSheet::class]($event);

        $table = $worksheet->getTableCollection()->offsetGet(0);
        $this->assertSame('A1:F2', $table->getRange());
        $this->assertSame('TableStyleMedium2', $table->getStyle()->getTheme());
        $this->assertSame(Border::BORDER_THIN, $worksheet->getStyle('A1')->getBorders()->getLeft()->getBorderStyle());
        $this->assertSame(Border::BORDER_THIN, $worksheet->getStyle('B2')->getBorders()->getBottom()->getBorderStyle());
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
