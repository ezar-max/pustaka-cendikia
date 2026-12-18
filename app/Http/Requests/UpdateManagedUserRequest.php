<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateManagedUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        $actor = $this->user();
        $user = $this->route('user');

        return $actor?->isAdmin()
            || ($actor?->isGuru() && $user instanceof User && $user->role === 'pengguna');
    }

    public function rules(): array
    {
        $user = $this->route('user');

        return [
            'username' => ['required', 'string', 'max:255', Rule::unique('users', 'username')->ignore($user)],
            'nis' => ['nullable', 'required_if:role,pengguna', 'string', 'max:255', Rule::unique('users', 'nis')->ignore($user)],
            'class_name' => ['nullable', 'required_if:role,pengguna', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user)],
            'role' => ['required', Rule::in($this->user()?->isAdmin() ? ['admin', 'guru', 'pengguna'] : ['pengguna'])],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
        ];
    }
}
