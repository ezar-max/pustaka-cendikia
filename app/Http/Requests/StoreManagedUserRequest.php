<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreManagedUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->canManageUsers() ?? false;
    }

    public function rules(): array
    {
        return [
            'username' => ['required', 'string', 'max:255', 'unique:users,username'],
            'nis' => ['nullable', 'required_if:role,pengguna', 'string', 'max:255', 'unique:users,nis'],
            'class_name' => ['nullable', 'required_if:role,pengguna', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::in($this->user()?->isAdmin() ? ['admin', 'guru', 'pengguna'] : ['pengguna'])],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ];
    }
}
