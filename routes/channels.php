<?php

use Illuminate\Support\Facades\Broadcast;

/*
|--------------------------------------------------------------------------
| Broadcast Channels
|--------------------------------------------------------------------------
|
| Here you may register all of the event broadcasting channels that your
| application supports. The given channel authorization callbacks are
| used to check if an authenticated user can listen to the channel.
|
*/

// User-specific private channel for direct notifications
Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Farm-specific private channel for branch-scoped notifications
Broadcast::channel('farm.{farmId}', function ($user, $farmId) {
    // Check if user has access to this farm
    return $user->farms()->where('farms.id', $farmId)->exists();
});

// Notification channel for user (for real-time notification updates)
Broadcast::channel('user.{userId}.notifications', function ($user, $userId) {
    return (int) $user->id === (int) $userId;
});

