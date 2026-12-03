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
        $requiresEbookFile = $book instanceof Book && $book->file_path === null;

        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'type' => ['required', Rule::in(['fisik', 'ebook'])],
            'title' => ['required', 'string', 'max:255'],
            'author' => ['required', 'string', 'max:255'],
            'publisher' => ['nullable', 'string', 'max:255'],
            'year' => ['nullable', 'integer', 'between:1000,2200'],
            'isbn' => ['nullable', 'string', 'max:32', Rule::unique('books', 'isbn')->ignore($book instanceof Book ? $book : null)],
            'description' => ['nullable', 'string', 'max:10000'],
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'stock_total' => ['required_if:type,fisik', 'nullable', 'integer', 'min:0'],
            'shelf_location' => ['required_if:type,fisik', 'nullable', 'string', 'max:100'],
            'file' => [$requiresEbookFile ? 'required_if:type,ebook' : 'nullable', 'mimes:pdf', 'max:20480'],
            'page_count' => ['nullable', 'integer', 'min:1'],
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
            'stock_total.required_if' => 'Jumlah stok wajib diisi untuk buku fisik.',
            'shelf_location.required_if' => 'Lokasi rak wajib diisi untuk buku fisik.',
            'file.mimes' => 'File ebook harus berformat PDF.',
            'file.max' => 'Ukuran file ebook maksimal 20 MB.',
        ];
    }
}
