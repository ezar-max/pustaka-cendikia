<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ReadingRankingService;
use Inertia\Inertia;
use Inertia\Response;

class ReadingRankingController extends Controller
{
    public function index(ReadingRankingService $readingRankingService): Response
    {
        return Inertia::render('Admin/Ranking/Index', [
            'readers' => $readingRankingService->rankedReaders(),
        ]);
    }

    public function show(User $user, ReadingRankingService $readingRankingService): Response
    {
        abort_unless($user->role === 'pengguna', 404);

        return Inertia::render('Admin/Ranking/Reader', [
            'reader' => [
                'id' => $user->id,
                'username' => $user->username,
                'nis' => $user->nis,
                'className' => $user->class_name,
            ],
            'books' => $readingRankingService->booksReadBy($user),
        ]);
    }
}
