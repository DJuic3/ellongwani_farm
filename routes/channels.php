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

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Farm-specific private channel
Broadcast::channel('farm.{farmId}', function ($user, $farmId) {
    // Check if user has access to this farm
    return $user->farms()->where('farms.id', $farmId)->exists();
});

