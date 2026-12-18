<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\ChangeInitialPasswordRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class PasswordChangeController extends Controller
{
    public function edit(Request $request): Response
    {
        return Inertia::render('Auth/ChangePassword', [
            'username' => $request->user()->username,
        ]);
    }

    public function update(ChangeInitialPasswordRequest $request): RedirectResponse
    {
        $request->user()->update([
            'password' => Hash::make($request->validated('password')),
            'must_change_password' => false,
        ]);

        $request->session()->regenerate();

        $user = $request->user();
        $redirectRoute = $user->isAdmin()
            ? 'admin.dashboard'
            : ($user->isGuru() ? 'admin.pengguna.index' : 'dashboard');

        return redirect()->route($redirectRoute)->with('success', 'Kata sandi baru berhasil disimpan.');
    }
}
