<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StatisticsFilterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'mode' => $this->input('mode', 'harian'),
            'from' => $this->input('from', today()->startOfMonth()->toDateString()),
            'to' => $this->input('to', today()->toDateString()),
        ]);
    }

    public function rules(): array
    {
        return [
            'mode' => ['required', Rule::in(['harian', 'mingguan', 'bulanan'])],
            'from' => ['required', 'date_format:Y-m-d'],
            'to' => ['required', 'date_format:Y-m-d', 'after_or_equal:from'],
            'category' => ['nullable', 'integer', 'exists:categories,id'],
            'type' => ['nullable', Rule::in(['fisik', 'ebook'])],
        ];
    }
}
