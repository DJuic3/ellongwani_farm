<?php

namespace App\Services;

use App\Models\Alert;
use App\Models\Farm;
use App\Events\AlertCreated;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class AlertService
{
    /**
     * Create an alert
     */
    public function createAlert(array $data, int $farmId): Alert
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            $data['status'] = 'active';
            
            $alert = Alert::create($data);
            
            // Broadcast alert event
            event(new AlertCreated($alert));
            
            // Trigger notifications
            $this->triggerNotifications($alert);
            
            return $alert;
        });
    }

    /**
     * Acknowledge an alert
     */
    public function acknowledgeAlert(Alert $alert, int $userId): Alert
    {
        return DB::transaction(function () use ($alert, $userId) {
            $alert->update([
                'status' => 'acknowledged',
                'acknowledged_by' => $userId,
                'acknowledged_at' => now(),
            ]);
            
            return $alert->fresh();
        });
    }

    /**
     * Resolve an alert
     */
    public function resolveAlert(Alert $alert, int $userId, ?string $notes = null): Alert
    {
        return DB::transaction(function () use ($alert, $userId, $notes) {
            $alert->update([
                'status' => 'resolved',
                'resolved_at' => now(),
                'resolution_notes' => $notes,
            ]);
            
            return $alert->fresh();
        });
    }

    /**
     * Check for critical conditions and create alerts
     */
    public function checkCriticalConditions(int $farmId): void
    {
        $farm = Farm::find($farmId);
        
        // Check animal health
        $this->checkAnimalHealth($farmId);
        
        // Check soil moisture
        $this->checkSoilMoisture($farmId);
        
        // Check inventory levels
        $this->checkInventoryLevels($farmId);
        
        // Check equipment maintenance
        $this->checkEquipmentMaintenance($farmId);
    }

    /**
     * Check animal health
     */
    private function checkAnimalHealth(int $farmId): void
    {
        // This would check for sick animals, overdue vaccinations, etc.
        // Implementation would query AnimalHealthRecord for critical conditions
    }

    /**
     * Check soil moisture
     */
    private function checkSoilMoisture(int $farmId): void
    {
        // This would check sensor readings for low soil moisture
        // Implementation would query SensorReadings for critical levels
    }

    /**
     * Check inventory levels
     */
    private function checkInventoryLevels(int $farmId): void
    {
        // This would check if inventory items are below minimum levels
        // Implementation would query InventoryItems
    }

    /**
     * Check equipment maintenance
     */
    private function checkEquipmentMaintenance(int $farmId): void
    {
        // This would check for overdue maintenance
        // Implementation would query Equipment for maintenance dates
    }

    /**
     * Trigger notifications for an alert
     */
    private function triggerNotifications(Alert $alert): void
    {
        // This would create notifications (email, SMS, in-app)
        // Implementation would use NotificationService
        Log::info("Alert created: {$alert->title}", ['alert_id' => $alert->id]);
    }
}

