<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateLibrarySettingsRequest;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    private const DEFAULTS = [
        'max_loans' => 3,
        'loan_days' => 7,
        'max_extend' => 1,
        'pickup_days' => 2,
        'fine_per_day' => 1000,
    ];

    public function index(): Response
    {
        $settings = Setting::query()->whereIn('key', array_keys(self::DEFAULTS))->pluck('value', 'key');

        return Inertia::render('Admin/Settings/Index', [
            'settings' => collect(self::DEFAULTS)
                ->map(fn (int $default, string $key): int => (int) ($settings[$key] ?? $default))
                ->all(),
        ]);
    }

    public function update(UpdateLibrarySettingsRequest $request): RedirectResponse
    {
        foreach ($request->validated() as $key => $value) {
            Setting::query()->updateOrCreate(['key' => $key], ['value' => (string) $value]);
        }

        return back()->with('success', 'Aturan peminjaman berhasil disimpan.');
    }
}
