<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LoanFilterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:100'],
            'status' => [
                'nullable',
                Rule::in([
                    'menunggu',
                    'disetujui',
                    'ditolak',
                    'dibatalkan',
                    'dipinjam',
                    'dikembalikan',
                ]),
            ],
        ];
    }
}
