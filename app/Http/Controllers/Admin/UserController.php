<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreManagedUserRequest;
use App\Http\Requests\UpdateManagedUserRequest;
use App\Http\Requests\UserFilterRequest;
use App\Models\ReadingProgress;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(UserFilterRequest $request): Response
    {
        $filters = $request->validated();
        $users = User::query()
            ->withCount([
                'readingProgress as reading_books_count' => fn (Builder $query): Builder => $query
                    ->whereHas('book', fn (Builder $bookQuery): Builder => $bookQuery->readable()),
            ])
            ->when($request->user()->isGuru(), fn (Builder $query): Builder => $query->where('role', 'pengguna'))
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
                'className' => $user->class_name,
                'email' => $user->email,
                'role' => $user->role,
                'isActive' => $user->is_active,
                'readingBooksCount' => $user->reading_books_count,
            ]);

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'filters' => [
                'q' => $filters['q'] ?? '',
                'role' => $filters['role'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
            'canAssignElevatedRoles' => $request->user()->isAdmin(),
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('Admin/Users/Form', [
            'user' => null,
            'canAssignElevatedRoles' => $request->user()->isAdmin(),
        ]);
    }

    public function store(StoreManagedUserRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['nis'] = $data['role'] === 'pengguna' ? ($data['nis'] ?? null) : null;
        $data['class_name'] = $data['role'] === 'pengguna' ? ($data['class_name'] ?? null) : null;
        $data['must_change_password'] = true;
        User::create($data);

        return redirect()->route('admin.pengguna.index')->with('success', 'Akun berhasil dibuat.');
    }

    public function show(Request $request, User $user): Response
    {
        $this->authorizeManagedUser($request->user(), $user);

        $readingProgress = $user->readingProgress()
            ->with('book:id,title,author,page_count')
            ->whereHas('book', fn (Builder $query): Builder => $query->readable())
            ->latest('last_read_at')
            ->paginate(15)
            ->through(fn (ReadingProgress $progress): array => [
                'id' => $progress->id,
                'title' => $progress->book->title,
                'author' => $progress->book->author,
                'status' => $progress->completed_at ? 'Selesai dibaca' : 'Sedang dibaca',
                'lastPage' => $progress->last_page,
                'pageCount' => $progress->book->page_count,
                'lastReadAt' => $progress->last_read_at?->toIso8601String(),
                'completedAt' => $progress->completed_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Users/Show', [
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'nis' => $user->nis,
                'className' => $user->class_name,
                'email' => $user->email,
                'role' => $user->role,
                'isActive' => $user->is_active,
            ],
            'readingProgress' => $readingProgress,
        ]);
    }

    public function edit(Request $request, User $user): Response
    {
        $this->authorizeManagedUser($request->user(), $user);

        return Inertia::render('Admin/Users/Form', [
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'nis' => $user->nis,
                'className' => $user->class_name,
                'email' => $user->email,
                'role' => $user->role,
                'isActive' => $user->is_active,
            ],
            'canAssignElevatedRoles' => $request->user()->isAdmin(),
        ]);
    }

    public function update(UpdateManagedUserRequest $request, User $user): RedirectResponse
    {
        $data = $request->validated();

        if ($data['role'] !== 'pengguna') {
            $data['nis'] = null;
            $data['class_name'] = null;
        }

        if (empty($data['password'])) {
            unset($data['password']);
        } else {
            $data['must_change_password'] = true;
        }

        if ($request->user()->is($user) && $data['role'] !== 'admin') {
            return back()->withErrors(['role' => 'Akun admin yang sedang digunakan tidak dapat diubah menjadi akun pengguna.']);
        }

        $user->update($data);

        return redirect()->route('admin.pengguna.index')->with('success', 'Data akun berhasil diperbarui.');
    }

    public function toggleStatus(Request $request, User $user): RedirectResponse
    {
        $this->authorizeManagedUser($request->user(), $user);
        abort_if($request->user()->is($user), 422, 'Akun yang sedang digunakan tidak dapat dinonaktifkan.');

        $user->update(['is_active' => ! $user->is_active]);

        return back()->with('success', $user->is_active ? 'Akun berhasil diaktifkan.' : 'Akun berhasil dinonaktifkan.');
    }

    private function authorizeManagedUser(User $actor, User $user): void
    {
        abort_unless($actor->isAdmin() || ($actor->isGuru() && $user->role === 'pengguna'), 403);
    }
}
