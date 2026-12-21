<?php

namespace App\Http\Controllers\Admin;

use App\Exports\StatisticsExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\StatisticsFilterRequest;
use App\Models\Book;
use App\Models\Category;
use App\Services\StatisticsService;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel as ExcelFacade;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class StatisticsController extends Controller
{
    public function index(StatisticsFilterRequest $request, StatisticsService $statistics): Response
    {
        $filters = $request->validated();
        $report = $statistics->report($filters);

        return Inertia::render('Admin/Statistics/Index', [
            'report' => $report,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'mode' => $filters['mode'],
                'from' => $filters['from'],
                'to' => $filters['to'],
                'category' => isset($filters['category']) ? (int) $filters['category'] : null,
            ],
        ]);
    }

    public function readers(Book $book, StatisticsFilterRequest $request, StatisticsService $statistics): Response
    {
        $filters = $request->validated();

        return Inertia::render('Admin/Statistics/Readers', [
            'readers' => $statistics->readersForBook($book->id),
            'filters' => [
                'mode' => $filters['mode'],
                'from' => $filters['from'],
                'to' => $filters['to'],
                'category' => isset($filters['category']) ? (int) $filters['category'] : null,
            ],
        ]);
    }

    public function export(StatisticsFilterRequest $request, StatisticsService $statistics): BinaryFileResponse
    {
        $filters = $request->validated();
        $report = $statistics->report($filters);
        $filename = sprintf(
            'rekap-pustaka-cendikia-%s-%s-%s.xlsx',
            $filters['mode'],
            $filters['from'],
            $filters['to'],
        );

        return ExcelFacade::download(
            new StatisticsExport($report['summary'], $report['details']),
            $filename,
        );
    }
}
