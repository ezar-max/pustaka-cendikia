<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreManagedUserRequest;
use App\Http\Requests\UpdateManagedUserRequest;
use App\Http\Requests\UserFilterRequest;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(UserFilterRequest $request): Response
    {
        $filters = $request->validated();
        $users = User::query()
            ->withCount('loans')
            ->when($filters['role'] ?? null, fn (Builder $query, string $role) => $query->where('role', $role))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('is_active', $status === 'aktif'))
            ->when($filters['q'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('username', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('nis', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(20)
            ->withQueryString()
            ->through(fn (User $user): array => [
                'id' => $user->id,
                'username' => $user->username,
                'nis' => $user->nis,
                'email' => $user->email,
                'role' => $user->role,
                'isActive' => $user->is_active,
                'loansCount' => $user->loans_count,
            ]);

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'filters' => [
                'q' => $filters['q'] ?? '',
                'role' => $filters['role'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Users/Form', ['user' => null]);
    }

    public function store(StoreManagedUserRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['nis'] = $data['role'] === 'admin' ? null : $data['nis'];
        User::create($data);

        return redirect()->route('admin.pengguna.index')->with('success', 'Akun berhasil dibuat.');
    }

    public function show(User $user): Response
    {
        $loans = $user->loans()
            ->with('book:id,title,author')
            ->latest('requested_at')
            ->paginate(15)
            ->through(fn (Loan $loan): array => [
                'id' => $loan->id,
                'code' => $loan->code,
                'book' => $loan->book->title,
                'status' => $loan->status,
                'requestedAt' => $loan->requested_at?->toIso8601String(),
                'dueAt' => $loan->due_at?->toIso8601String(),
                'returnedAt' => $loan->returned_at?->toIso8601String(),
                'fineAmount' => $loan->fine_amount,
            ]);

        return Inertia::render('Admin/Users/Show', [
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'nis' => $user->nis,
                'email' => $user->email,
                'role' => $user->role,
                'isActive' => $user->is_active,
            ],
            'loans' => $loans,
        ]);
    }

    public function edit(User $user): Response
    {
        return Inertia::render('Admin/Users/Form', [
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'nis' => $user->nis,
                'email' => $user->email,
                'role' => $user->role,
                'isActive' => $user->is_active,
            ],
        ]);
    }

    public function update(UpdateManagedUserRequest $request, User $user): RedirectResponse
    {
        $data = $request->validated();

        if ($data['role'] === 'admin') {
            $data['nis'] = null;
        }

        if (empty($data['password'])) {
            unset($data['password']);
        }

        if ($request->user()->is($user) && $data['role'] !== 'admin') {
            return back()->withErrors(['role' => 'Akun admin yang sedang digunakan tidak dapat diubah menjadi akun pengguna.']);
        }

        $user->update($data);

        return redirect()->route('admin.pengguna.index')->with('success', 'Data akun berhasil diperbarui.');
    }

    public function toggleStatus(User $user): RedirectResponse
    {
        abort_if(request()->user()->is($user), 422, 'Akun admin yang sedang digunakan tidak dapat dinonaktifkan.');

        $user->update(['is_active' => ! $user->is_active]);

        return back()->with('success', $user->is_active ? 'Akun berhasil diaktifkan.' : 'Akun berhasil dinonaktifkan.');
    }
}
