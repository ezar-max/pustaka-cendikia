<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReadingNote extends Model
{
    protected $fillable = [
        'user_id',
        'book_id',
        'page',
        'is_bookmarked',
        'note',
    ];

    protected function casts(): array
    {
        return [
            'page' => 'integer',
            'is_bookmarked' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }
    //
}
