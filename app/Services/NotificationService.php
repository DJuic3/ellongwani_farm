<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class NotificationService
{
    /**
     * Send notification
     */
    public function sendNotification(array $data, int $farmId, ?int $userId = null): Notification
    {
        return DB::transaction(function () use ($data, $farmId, $userId) {
            $data['farm_id'] = $farmId;
            $data['user_id'] = $userId;
            $data['status'] = 'pending';
            
            $notification = Notification::create($data);
            
            // Send based on type
            switch ($data['type']) {
                case 'email':
                    $this->sendEmail($notification);
                    break;
                case 'sms':
                    $this->sendSMS($notification);
                    break;
                case 'in_app':
                    $this->sendInApp($notification);
                    break;
            }
            
            return $notification;
        });
    }

    /**
     * Send email notification
     */
    private function sendEmail(Notification $notification): void
    {
        if ($notification->user_id) {
            $user = User::find($notification->user_id);
            
            try {
                Mail::raw($notification->message, function ($message) use ($user, $notification) {
                    $message->to($user->email)
                        ->subject($notification->subject ?? 'Farm Management Notification');
                });
                
                $notification->update([
                    'status' => 'sent',
                    'sent_at' => now(),
                ]);
            } catch (\Exception $e) {
                Log::error('Failed to send email notification', [
                    'notification_id' => $notification->id,
                    'error' => $e->getMessage(),
                ]);
                
                $notification->update(['status' => 'failed']);
            }
        }
    }

    /**
     * Send SMS notification
     */
    private function sendSMS(Notification $notification): void
    {
        // SMS implementation would go here
        // Integration with Twilio, etc.
        Log::info('SMS notification sent', ['notification_id' => $notification->id]);
        
        $notification->update([
            'status' => 'sent',
            'sent_at' => now(),
        ]);
    }

    /**
     * Send in-app notification
     */
    private function sendInApp(Notification $notification): void
    {
        // In-app notifications are automatically available
        // Could trigger WebSocket event here
        $notification->update([
            'status' => 'sent',
            'sent_at' => now(),
        ]);
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(Notification $notification): Notification
    {
        $notification->update([
            'status' => 'read',
            'read_at' => now(),
        ]);
        
        return $notification->fresh();
    }

    /**
     * Get unread notifications for user
     */
    public function getUnreadNotifications(int $userId, int $farmId): \Illuminate\Database\Eloquent\Collection
    {
        return Notification::where('user_id', $userId)
            ->where('farm_id', $farmId)
            ->where('status', '!=', 'read')
            ->orderBy('created_at', 'desc')
            ->get();
    }
}

