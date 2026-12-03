<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Loan extends Model
{
    public const STATUS_WAITING = 'menunggu';

    public const STATUS_APPROVED = 'disetujui';

    public const STATUS_REJECTED = 'ditolak';

    public const STATUS_CANCELLED = 'dibatalkan';

    public const STATUS_BORROWED = 'dipinjam';

    public const STATUS_RETURNED = 'dikembalikan';

    protected $fillable = [
        'code',
        'user_id',
        'book_id',
        'status',
        'requested_at',
        'approved_at',
        'approved_by',
        'pickup_deadline',
        'borrowed_at',
        'due_at',
        'returned_at',
        'extended_count',
        'fine_amount',
        'fine_paid_at',
        'admin_note',
    ];

    protected function casts(): array
    {
        return [
            'requested_at' => 'datetime',
            'approved_at' => 'datetime',
            'pickup_deadline' => 'datetime',
            'borrowed_at' => 'datetime',
            'due_at' => 'datetime',
            'returned_at' => 'datetime',
            'fine_paid_at' => 'datetime',
            'extended_count' => 'integer',
            'fine_amount' => 'integer',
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

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
