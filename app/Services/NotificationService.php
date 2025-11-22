<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\User;
use App\Models\Farm;
use App\Events\NotificationCreated;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Broadcast;
use Illuminate\Broadcasting\BroadcastException;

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
        // Update status
        $notification->update([
            'status' => 'sent',
            'sent_at' => now(),
        ]);

        // Broadcast real-time notification via WebSocket
        try {
            event(new NotificationCreated($notification));
        } catch (BroadcastException $e) {
            Log::warning('Failed to broadcast notification', [
                'notification_id' => $notification->id,
                'error' => $e->getMessage(),
            ]);
            // Continue even if broadcast fails - notification is still stored
        }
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

    /**
     * Get all notifications for user (paginated)
     */
    public function getNotifications(int $userId, int $farmId, int $perPage = 20)
    {
        return Notification::where('user_id', $userId)
            ->where('farm_id', $farmId)
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    /**
     * Mark all notifications as read for user
     */
    public function markAllAsRead(int $userId, int $farmId): int
    {
        return Notification::where('user_id', $userId)
            ->where('farm_id', $farmId)
            ->where('status', '!=', 'read')
            ->update([
                'status' => 'read',
                'read_at' => now(),
            ]);
    }

    /**
     * Get unread count for user
     */
    public function getUnreadCount(int $userId, int $farmId): int
    {
        return Notification::where('user_id', $userId)
            ->where('farm_id', $farmId)
            ->where('status', '!=', 'read')
            ->count();
    }

    /**
     * Notify end of day completed - to branch managers and admins
     */
    public function notifyEndOfDayCompleted(int $farmId, array $metadata = []): void
    {
        $users = $this->getUsersByRoles($farmId, ['admin', 'manager']);

        $notificationData = [
            'type' => 'in_app',
            'subject' => 'End of Day Completed',
            'message' => 'End of day has been completed successfully.',
            'metadata' => array_merge([
                'notification_type' => 'end_of_day_completed',
                'farm_id' => $farmId,
            ], $metadata),
        ];

        foreach ($users as $user) {
            $this->sendNotification($notificationData, $farmId, $user->id);
        }
    }

    /**
     * Notify sale reversal - to cashiers, branch managers, and admins
     */
    public function notifySaleReversal(int $farmId, string $saleNumber, int $reversedBy, array $metadata = []): void
    {
        $users = $this->getUsersByRoles($farmId, ['admin', 'manager', 'staff']);
        
        // Also get cashiers specifically
        $cashiers = $this->getUsersByRoles($farmId, ['staff']);

        $allUsers = $users->merge($cashiers)->unique('id');

        $reversedByUser = User::find($reversedBy);

        $notificationData = [
            'type' => 'in_app',
            'subject' => 'Sale Reversed',
            'message' => "Sale {$saleNumber} has been reversed by {$reversedByUser->name}.",
            'metadata' => array_merge([
                'notification_type' => 'sale_reversal',
                'farm_id' => $farmId,
                'sale_number' => $saleNumber,
                'reversed_by' => $reversedBy,
            ], $metadata),
        ];

        foreach ($allUsers as $user) {
            $this->sendNotification($notificationData, $farmId, $user->id);
        }
    }

    /**
     * Notify till status change - to all branch users
     */
    public function notifyTillStatusChange(int $farmId, string $tillId, string $status, string $changedBy, array $metadata = []): void
    {
        $users = $this->getFarmUsers($farmId);

        $changedByUser = User::find($changedBy);

        $notificationData = [
            'type' => 'in_app',
            'subject' => 'Till Status Changed',
            'message' => "Till {$tillId} status changed to {$status} by {$changedByUser->name}.",
            'metadata' => array_merge([
                'notification_type' => 'till_status_change',
                'farm_id' => $farmId,
                'till_id' => $tillId,
                'status' => $status,
                'changed_by' => $changedBy,
            ], $metadata),
        ];

        foreach ($users as $user) {
            $this->sendNotification($notificationData, $farmId, $user->id);
        }
    }

    /**
     * Notify employee created - to all active users
     */
    public function notifyEmployeeCreated(int $farmId, string $employeeName, int $createdBy, array $metadata = []): void
    {
        $users = $this->getFarmUsers($farmId, true); // Only active users

        $createdByUser = User::find($createdBy);

        $notificationData = [
            'type' => 'in_app',
            'subject' => 'New Employee Added',
            'message' => "New employee {$employeeName} has been added by {$createdByUser->name}.",
            'metadata' => array_merge([
                'notification_type' => 'employee_created',
                'farm_id' => $farmId,
                'employee_name' => $employeeName,
                'created_by' => $createdBy,
            ], $metadata),
        ];

        foreach ($users as $user) {
            $this->sendNotification($notificationData, $farmId, $user->id);
        }
    }

    /**
     * Notify direct message - to specific recipient
     */
    public function notifyDirectMessage(int $farmId, int $recipientId, string $message, int $senderId, string $subject = 'New Message', array $metadata = []): Notification
    {
        $sender = User::find($senderId);

        $notificationData = [
            'type' => 'in_app',
            'subject' => $subject,
            'message' => $message,
            'metadata' => array_merge([
                'notification_type' => 'direct_message',
                'farm_id' => $farmId,
                'sender_id' => $senderId,
                'sender_name' => $sender->name,
            ], $metadata),
        ];

        return $this->sendNotification($notificationData, $farmId, $recipientId);
    }

    /**
     * Get users by roles for a farm
     */
    private function getUsersByRoles(int $farmId, array $roles): \Illuminate\Database\Eloquent\Collection
    {
        return User::whereHas('farms', function ($query) use ($farmId) {
            $query->where('farms.id', $farmId)
                ->where('farm_user.is_active', true);
        })
        ->whereHas('roles', function ($query) use ($roles) {
            $query->whereIn('name', $roles);
        })
        ->get();
    }

    /**
     * Get all users for a farm
     */
    private function getFarmUsers(int $farmId, bool $activeOnly = false): \Illuminate\Database\Eloquent\Collection
    {
        $query = User::whereHas('farms', function ($query) use ($farmId, $activeOnly) {
            $query->where('farms.id', $farmId);
            if ($activeOnly) {
                $query->where('farm_user.is_active', true);
            }
        });

        return $query->get();
    }

    /**
     * Notify schedule reminder - 1 hour before schedule
     */
    public function notifyScheduleReminder(int $farmId, string $scheduleTitle, string $scheduleTime, int $assignedUserId, array $metadata = []): Notification
    {
        $notificationData = [
            'type' => 'in_app',
            'subject' => 'Schedule Reminder',
            'message' => "Reminder: {$scheduleTitle} is scheduled in 1 hour at {$scheduleTime}.",
            'metadata' => array_merge([
                'notification_type' => 'schedule_reminder',
                'farm_id' => $farmId,
                'schedule_title' => $scheduleTitle,
                'schedule_time' => $scheduleTime,
            ], $metadata),
        ];

        return $this->sendNotification($notificationData, $farmId, $assignedUserId);
    }

    /**
     * Notify large POS sale - to branch managers and admins
     */
    public function notifyLargeSale(int $farmId, string $saleNumber, float $amount, string $currency, int $createdBy, float $threshold = 1000, array $metadata = []): void
    {
        if ($amount < $threshold) {
            return; // Only notify for large sales
        }

        $users = $this->getUsersByRoles($farmId, ['admin', 'manager']);
        $createdByUser = User::find($createdBy);

        $notificationData = [
            'type' => 'in_app',
            'subject' => 'Large Sale Alert',
            'message' => "Large sale detected: {$saleNumber} for {$currency} " . number_format($amount, 2) . " by {$createdByUser->name}.",
            'metadata' => array_merge([
                'notification_type' => 'large_sale',
                'farm_id' => $farmId,
                'sale_number' => $saleNumber,
                'amount' => $amount,
                'currency' => $currency,
                'created_by' => $createdBy,
                'threshold' => $threshold,
            ], $metadata),
        ];

        foreach ($users as $user) {
            $this->sendNotification($notificationData, $farmId, $user->id);
        }
    }

    /**
     * Notify new animal added - to all farm users
     */
    public function notifyNewAnimal(int $farmId, string $animalName, string $animalType, int $createdBy, array $metadata = []): void
    {
        $users = $this->getFarmUsers($farmId, true);
        $createdByUser = User::find($createdBy);

        $notificationData = [
            'type' => 'in_app',
            'subject' => 'New Animal Added',
            'message' => "New {$animalType} '{$animalName}' has been added by {$createdByUser->name}.",
            'metadata' => array_merge([
                'notification_type' => 'new_animal',
                'farm_id' => $farmId,
                'animal_name' => $animalName,
                'animal_type' => $animalType,
                'created_by' => $createdBy,
            ], $metadata),
        ];

        foreach ($users as $user) {
            $this->sendNotification($notificationData, $farmId, $user->id);
        }
    }

    /**
     * Notify new staff added - to managers and admins
     */
    public function notifyNewStaff(int $farmId, string $staffName, int $createdBy, array $metadata = []): void
    {
        $users = $this->getUsersByRoles($farmId, ['admin', 'manager']);
        $createdByUser = User::find($createdBy);

        $notificationData = [
            'type' => 'in_app',
            'subject' => 'New Staff Member Added',
            'message' => "New staff member '{$staffName}' has been added by {$createdByUser->name}.",
            'metadata' => array_merge([
                'notification_type' => 'new_staff',
                'farm_id' => $farmId,
                'staff_name' => $staffName,
                'created_by' => $createdBy,
            ], $metadata),
        ];

        foreach ($users as $user) {
            $this->sendNotification($notificationData, $farmId, $user->id);
        }
    }

    /**
     * Notify new leave request - to managers and admins
     */
    public function notifyNewLeave(int $farmId, string $staffName, string $leaveType, string $startDate, string $endDate, int $createdBy, array $metadata = []): void
    {
        $users = $this->getUsersByRoles($farmId, ['admin', 'manager']);
        $createdByUser = User::find($createdBy);

        $notificationData = [
            'type' => 'in_app',
            'subject' => 'New Leave Request',
            'message' => "{$staffName} has submitted a {$leaveType} leave request from {$startDate} to {$endDate}.",
            'metadata' => array_merge([
                'notification_type' => 'new_leave',
                'farm_id' => $farmId,
                'staff_name' => $staffName,
                'leave_type' => $leaveType,
                'start_date' => $startDate,
                'end_date' => $endDate,
                'created_by' => $createdBy,
            ], $metadata),
        ];

        foreach ($users as $user) {
            $this->sendNotification($notificationData, $farmId, $user->id);
        }
    }

    /**
     * Notify new customer added - to managers and admins
     */
    public function notifyNewCustomer(int $farmId, string $customerName, int $createdBy, array $metadata = []): void
    {
        $users = $this->getUsersByRoles($farmId, ['admin', 'manager']);
        $createdByUser = User::find($createdBy);

        $notificationData = [
            'type' => 'in_app',
            'subject' => 'New Customer Added',
            'message' => "New customer '{$customerName}' has been added by {$createdByUser->name}.",
            'metadata' => array_merge([
                'notification_type' => 'new_customer',
                'farm_id' => $farmId,
                'customer_name' => $customerName,
                'created_by' => $createdBy,
            ], $metadata),
        ];

        foreach ($users as $user) {
            $this->sendNotification($notificationData, $farmId, $user->id);
        }
    }

    /**
     * Notify new supplier added - to managers and admins
     */
    public function notifyNewSupplier(int $farmId, string $supplierName, int $createdBy, array $metadata = []): void
    {
        $users = $this->getUsersByRoles($farmId, ['admin', 'manager']);
        $createdByUser = User::find($createdBy);

        $notificationData = [
            'type' => 'in_app',
            'subject' => 'New Supplier Added',
            'message' => "New supplier '{$supplierName}' has been added by {$createdByUser->name}.",
            'metadata' => array_merge([
                'notification_type' => 'new_supplier',
                'farm_id' => $farmId,
                'supplier_name' => $supplierName,
                'created_by' => $createdBy,
            ], $metadata),
        ];

        foreach ($users as $user) {
            $this->sendNotification($notificationData, $farmId, $user->id);
        }
    }
}

