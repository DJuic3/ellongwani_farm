# WebSocket Setup Guide

## Pusher Configuration

### 1. Create Pusher Account
1. Go to https://pusher.com
2. Sign up for a free account
3. Create a new app
4. Copy your credentials

### 2. Update .env File

Add the following to your `.env` file:

```env
BROADCAST_DRIVER=pusher

PUSHER_APP_ID=your_app_id
PUSHER_APP_KEY=your_app_key
PUSHER_APP_SECRET=your_app_secret
PUSHER_APP_CLUSTER=mt1

VITE_PUSHER_APP_KEY="${PUSHER_APP_KEY}"
VITE_PUSHER_APP_CLUSTER="${PUSHER_APP_CLUSTER}"
```

### 3. Configure Broadcasting

The broadcasting configuration is already set up in `config/broadcasting.php`. Make sure it's using Pusher:

```php
'pusher' => [
    'driver' => 'pusher',
    'key' => env('PUSHER_APP_KEY'),
    'secret' => env('PUSHER_APP_SECRET'),
    'app_id' => env('PUSHER_APP_ID'),
    'options' => [
        'cluster' => env('PUSHER_APP_CLUSTER'),
        'host' => env('PUSHER_HOST') ?: 'api-'.env('PUSHER_APP_CLUSTER', 'mt1').'.pusher.com',
        'port' => env('PUSHER_PORT', 443),
        'scheme' => env('PUSHER_SCHEME', 'https'),
        'encrypted' => true,
        'useTLS' => env('PUSHER_SCHEME', 'https') === 'https',
    ],
],
```

### 4. User Authentication for Private Channels

Update `routes/channels.php`:

```php
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('farm.{farmId}', function ($user, $farmId) {
    // Check if user has access to this farm
    return $user->farms()->where('farms.id', $farmId)->exists();
});
```

### 5. How It Works

#### Real-time Notifications
When a notification is created, it's automatically sent to all users connected to the farm's private channel.

#### Alert Broadcasting
When an alert is created via `AlertService`, it broadcasts an `AlertCreated` event to the farm's channel.

#### Data Updates
Use the `DataUpdated` event to broadcast any data changes:

```php
use App\Events\DataUpdated;

event(new DataUpdated($farmId, 'animal', ['id' => $animalId]));
```

### 6. Frontend Integration

The frontend is already configured in `resources/js/echo.ts`. It will:

- Listen for notifications on `farm.{farmId}` channel
- Listen for alert events
- Listen for data update events
- Automatically refresh the dashboard when updates occur

### 7. Testing

1. Start your Laravel server: `php artisan serve`
2. Start Vite: `npm run dev`
3. Open the application in multiple browser tabs
4. Create an alert or notification in one tab
5. Watch it appear in real-time in other tabs

### 8. Alternative: Laravel Reverb (Local Development)

For local development without Pusher, you can use Laravel Reverb:

```bash
composer require laravel/reverb
php artisan reverb:install
php artisan migrate
```

Then update `.env`:
```env
BROADCAST_DRIVER=reverb
REVERB_APP_ID=my-app-id
REVERB_APP_KEY=my-app-key
REVERB_APP_SECRET=my-app-secret
REVERB_HOST=localhost
REVERB_PORT=8080
REVERB_SCHEME=http
```

Start Reverb:
```bash
php artisan reverb:start
```

## Events Created

1. **AlertCreated** - Broadcasts when a new alert is created
2. **DataUpdated** - Broadcasts when data is updated (animals, crops, etc.)

## Usage Examples

### Broadcasting an Alert
```php
use App\Services\AlertService;

$alertService = app(AlertService::class);
$alert = $alertService->createAlert([
    'title' => 'Critical Health Issue',
    'message' => 'Animal requires immediate attention',
    'alert_type' => 'health',
    'severity' => 'critical',
    'alertable_type' => Animal::class,
    'alertable_id' => $animalId,
], $farmId);
```

### Broadcasting Data Updates
```php
use App\Events\DataUpdated;

// After creating/updating an animal
event(new DataUpdated($farmId, 'animal', ['id' => $animal->id]));

// After creating a transaction
event(new DataUpdated($farmId, 'transaction', ['id' => $transaction->id]));
```

## Troubleshooting

1. **WebSocket not connecting**
   - Check Pusher credentials in `.env`
   - Verify VITE_PUSHER_APP_KEY is set
   - Check browser console for errors

2. **Events not broadcasting**
   - Ensure `BROADCAST_DRIVER=pusher` in `.env`
   - Check queue is running if using queues
   - Verify channel authorization in `routes/channels.php`

3. **Frontend not receiving events**
   - Check `window.Echo` is defined
   - Verify `window.farmId` is set
   - Check browser console for connection status

