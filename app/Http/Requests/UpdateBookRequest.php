<?php

namespace App\Http\Requests;

use App\Models\Book;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBookRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin';
    }

    public function rules(): array
    {
        $book = $this->route('book');
        $type = $book instanceof Book ? $book->type : $this->input('type');
        $isPhysicalBook = $type === 'fisik';
        $requiresEbookFile = ! $isPhysicalBook && $book instanceof Book && ($book->pdf_path ?? $book->file_path) === null;

        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'type' => ['required', Rule::in([$type])],
            'title' => ['required', 'string', 'max:255'],
            'author' => ['required', 'string', 'max:255'],
            'publisher' => ['nullable', 'string', 'max:255'],
            'year' => ['nullable', 'integer', 'between:1000,2200'],
            'isbn' => ['nullable', 'string', 'max:32', Rule::unique('books', 'isbn')->ignore($book instanceof Book ? $book : null)],
            'description' => ['nullable', 'string', 'max:10000'],
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'file' => [$isPhysicalBook ? 'prohibited' : ($requiresEbookFile ? 'required' : 'nullable'), 'mimes:pdf', 'max:20480'],
            'page_count' => ['nullable', 'integer', 'min:1'],
            'stock_total' => [$isPhysicalBook ? 'required' : 'prohibited', 'integer', 'min:0', 'max:100000'],
            'shelf_location' => [$isPhysicalBook ? 'required' : 'prohibited', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'category_id.required' => 'Kategori wajib dipilih.',
            'title.required' => 'Judul buku wajib diisi.',
            'author.required' => 'Penulis wajib diisi.',
            'cover.image' => 'Sampul harus berupa gambar.',
            'cover.mimes' => 'Sampul hanya boleh berformat JPG, PNG, atau WEBP.',
            'cover.max' => 'Ukuran sampul maksimal 2 MB.',
            'file.mimes' => 'File ebook harus berformat PDF.',
            'file.max' => 'Ukuran file ebook maksimal 20 MB.',
            'stock_total.required' => 'Jumlah stok buku fisik wajib diisi.',
            'shelf_location.required' => 'Lokasi rak buku fisik wajib diisi.',
        ];
    }
}
