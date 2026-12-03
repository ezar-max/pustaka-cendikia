<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePasswordResetLinkRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Password;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function store(StorePasswordResetLinkRequest $request): RedirectResponse
    {
        $status = Password::sendResetLink($request->validated());
        $message = $status === Password::RESET_LINK_SENT
            ? 'Tautan pengaturan ulang kata sandi telah dikirim ke email.'
            : 'Email tidak ditemukan atau tautan belum dapat dikirim. Coba kembali beberapa saat lagi.';

        return back()->with('status', $message);
    }
}
