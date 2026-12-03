<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateLibrarySettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'max_loans' => ['required', 'integer', 'min:1', 'max:10'],
            'loan_days' => ['required', 'integer', 'min:1', 'max:60'],
            'max_extend' => ['required', 'integer', 'min:0', 'max:5'],
            'pickup_days' => ['required', 'integer', 'min:1', 'max:14'],
            'fine_per_day' => ['required', 'integer', 'min:0', 'max:1000000'],
        ];
    }
}
