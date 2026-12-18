<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    public function index(): Response
    {
        $logs = ActivityLog::query()
            ->with('user:id,username')
            ->where('action', 'not like', 'admin.peminjaman.%')
            ->where('action', 'not like', 'admin.pengaturan.%')
            ->latest()
            ->paginate(30)
            ->through(fn (ActivityLog $log): array => [
                'id' => $log->id,
                'user' => $log->user?->username ?? 'Akun dihapus',
                'action' => $log->action,
                'subjectType' => $log->subject_type,
                'subjectId' => $log->subject_id,
                'createdAt' => $log->created_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Activity/Index', ['logs' => $logs]);
    }
}
