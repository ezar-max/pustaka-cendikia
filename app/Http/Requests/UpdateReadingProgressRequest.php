<?php

namespace App\Http\Requests;

use App\Models\Book;
use Illuminate\Foundation\Http\FormRequest;

class UpdateReadingProgressRequest extends FormRequest
{
    public function authorize(): bool
    {
        $book = $this->route('book');

        return $this->user()?->role === 'pengguna'
            && $book instanceof Book
            && $book->is_active
            && $book->type === 'ebook';
    }

    public function rules(): array
    {
        $book = $this->route('book');
        $maximumPage = $book instanceof Book ? $book->page_count : null;

        return [
            'last_page' => [
                'required',
                'integer',
                'min:1',
                ...($maximumPage !== null ? ["max:{$maximumPage}"] : []),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'last_page.required' => 'Halaman terakhir wajib diisi.',
            'last_page.integer' => 'Halaman terakhir harus berupa angka.',
            'last_page.min' => 'Halaman terakhir minimal 1.',
            'last_page.max' => 'Halaman terakhir melebihi jumlah halaman buku.',
        ];
    }
}
