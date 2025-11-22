<?php

namespace App\Events;

use App\Models\Notification;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NotificationCreated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    /**
     * The name of the queue the job should be sent to.
     *
     * @var string|null
     */
    public $queue = 'notifications';

    public $notification;

    /**
     * Create a new event instance.
     */
    public function __construct(Notification $notification)
    {
        $this->notification = $notification->load('farm', 'user');
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        // Broadcast to farm channel for branch-scoped notifications
        $channels = [
            new PrivateChannel('farm.' . $this->notification->farm_id),
        ];

        // If notification is for a specific user, also broadcast to user channel
        if ($this->notification->user_id) {
            $channels[] = new PrivateChannel('App.Models.User.' . $this->notification->user_id);
        }

        return $channels;
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'notification.created';
    }

    /**
     * Get the data to broadcast.
     *
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'id' => $this->notification->id,
            'farm_id' => $this->notification->farm_id,
            'user_id' => $this->notification->user_id,
            'type' => $this->notification->type,
            'subject' => $this->notification->subject,
            'message' => $this->notification->message,
            'status' => $this->notification->status,
            'metadata' => $this->notification->metadata,
            'created_at' => $this->notification->created_at->toISOString(),
        ];
    }
}
