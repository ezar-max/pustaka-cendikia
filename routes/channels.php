<?php

use App\Models\Conversation;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('conversations.{conversation}', function (User $user, string $conversationId): bool {
    $conversation = Conversation::query()->find($conversationId);

    return $user->is_active
        && $conversation !== null
        && ($user->isAdmin() || (int) $conversation->user_id === $user->id);
});
