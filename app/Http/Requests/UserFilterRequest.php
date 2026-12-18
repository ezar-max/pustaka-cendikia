<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UserFilterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->canManageUsers() ?? false;
    }

    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:100'],
            'role' => ['nullable', Rule::in($this->user()?->isAdmin() ? ['admin', 'guru', 'pengguna'] : ['pengguna'])],
            'status' => ['nullable', Rule::in(['aktif', 'nonaktif'])],
        ];
    }
}
