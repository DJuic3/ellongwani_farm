<?php

namespace App\Services;

use App\Models\Vehicle;
use App\Models\Shipment;
use App\Models\Route;
use App\Models\Driver;
use App\Models\FuelRecord;
use App\Models\VehicleMaintenance;
use App\Models\DeliveryTracking;
use App\Models\ShipmentItem;
use App\Models\ElectricityMeter;
use App\Models\ElectricityReading;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LogisticsService
{
    /**
     * Create a new vehicle
     */
    public function createVehicle(array $data, int $farmId): Vehicle
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            
            // Auto-generate vehicle number
            if (!isset($data['vehicle_number'])) {
                $data['vehicle_number'] = $this->generateVehicleNumber($farmId);
            }
            
            return Vehicle::create($data);
        });
    }

    /**
     * Create a new shipment
     */
    public function createShipment(array $data, int $farmId): Shipment
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            
            // Auto-generate shipment number
            if (!isset($data['shipment_number'])) {
                $data['shipment_number'] = $this->generateShipmentNumber($farmId);
            }
            
            $items = $data['items'] ?? [];
            unset($data['items']);
            
            $shipment = Shipment::create($data);
            
            // Create shipment items
            if (!empty($items)) {
                foreach ($items as $item) {
                    $shipment->items()->create($item);
                }
            }
            
            // Create initial tracking record
            $shipment->tracking()->create([
                'farm_id' => $farmId,
                'status' => $data['status'] ?? 'pending',
                'status_updated_at' => now(),
            ]);
            
            return $shipment;
        });
    }

    /**
     * Create a new route
     */
    public function createRoute(array $data, int $farmId): Route
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            
            // Auto-generate route number
            if (!isset($data['route_number'])) {
                $data['route_number'] = $this->generateRouteNumber($farmId);
            }
            
            return Route::create($data);
        });
    }

    /**
     * Create a new driver
     */
    public function createDriver(array $data, int $farmId): Driver
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            
            // Auto-generate driver number
            if (!isset($data['driver_number'])) {
                $data['driver_number'] = $this->generateDriverNumber($farmId);
            }
            
            return Driver::create($data);
        });
    }

    /**
     * Record fuel consumption
     */
    public function recordFuel(array $data, int $farmId): FuelRecord
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            $data['total_cost'] = $data['quantity'] * $data['price_per_unit'];
            
            $fuelRecord = FuelRecord::create($data);
            
            // Update vehicle odometer if provided
            if (isset($data['vehicle_id']) && isset($data['odometer_reading'])) {
                Vehicle::where('id', $data['vehicle_id'])
                    ->update(['odometer_reading' => $data['odometer_reading']]);
            }
            
            return $fuelRecord;
        });
    }

    /**
     * Record vehicle maintenance
     */
    public function recordMaintenance(array $data, int $farmId): VehicleMaintenance
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            
            // Auto-generate maintenance number
            if (!isset($data['maintenance_number'])) {
                $data['maintenance_number'] = $this->generateMaintenanceNumber($farmId);
            }
            
            return VehicleMaintenance::create($data);
        });
    }

    /**
     * Update delivery tracking
     */
    public function updateTracking(int $shipmentId, array $data, int $farmId): DeliveryTracking
    {
        return DB::transaction(function () use ($shipmentId, $data, $farmId) {
            $data['farm_id'] = $farmId;
            $data['shipment_id'] = $shipmentId;
            $data['status_updated_at'] = now();
            
            $tracking = DeliveryTracking::create($data);
            
            // Update shipment status
            Shipment::where('id', $shipmentId)->update(['status' => $data['status']]);
            
            return $tracking;
        });
    }

    /**
     * Create electricity meter
     */
    public function createElectricityMeter(array $data, int $farmId): ElectricityMeter
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            return ElectricityMeter::create($data);
        });
    }

    /**
     * Record electricity reading
     */
    public function recordElectricityReading(array $data, int $farmId): ElectricityReading
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            
            // Get previous reading
            $previousReading = ElectricityReading::where('electricity_meter_id', $data['electricity_meter_id'])
                ->latest('reading_date')
                ->first();
            
            if ($previousReading) {
                $data['previous_reading'] = $previousReading->meter_reading;
                $data['units_consumed'] = $data['meter_reading'] - $previousReading->meter_reading;
            }
            
            // Calculate costs if cost_per_unit is provided
            if (isset($data['cost_per_unit']) && isset($data['units_consumed'])) {
                $data['total_cost'] = $data['units_consumed'] * $data['cost_per_unit'];
                $data['total_bill'] = ($data['total_cost'] ?? 0) + ($data['fixed_charges'] ?? 0) + ($data['tax_amount'] ?? 0);
            }
            
            return ElectricityReading::create($data);
        });
    }

    /**
     * Get logistics statistics for a farm
     */
    public function getFarmStatistics(int $farmId): array
    {
        return [
            'vehicles' => [
                'total' => Vehicle::where('farm_id', $farmId)->count(),
                'active' => Vehicle::where('farm_id', $farmId)->where('status', 'active')->count(),
                'in_maintenance' => Vehicle::where('farm_id', $farmId)->where('status', 'maintenance')->count(),
            ],
            'shipments' => [
                'total' => Shipment::where('farm_id', $farmId)->count(),
                'in_transit' => Shipment::where('farm_id', $farmId)->where('status', 'in_transit')->count(),
                'pending' => Shipment::where('farm_id', $farmId)->where('status', 'pending')->count(),
                'delivered' => Shipment::where('farm_id', $farmId)->where('status', 'delivered')->count(),
            ],
            'drivers' => [
                'total' => Driver::where('farm_id', $farmId)->count(),
                'active' => Driver::where('farm_id', $farmId)->where('status', 'active')->count(),
            ],
            'fuel' => [
                'total_cost' => FuelRecord::where('farm_id', $farmId)->sum('total_cost'),
                'total_quantity' => FuelRecord::where('farm_id', $farmId)->sum('quantity'),
            ],
            'electricity' => [
                'total_meters' => ElectricityMeter::where('farm_id', $farmId)->count(),
                'total_consumption' => ElectricityReading::where('farm_id', $farmId)
                    ->whereMonth('reading_date', now()->month)
                    ->sum('units_consumed'),
                'total_cost' => ElectricityReading::where('farm_id', $farmId)
                    ->whereMonth('reading_date', now()->month)
                    ->sum('total_bill'),
            ],
        ];
    }

    /**
     * Generate vehicle number
     */
    private function generateVehicleNumber(int $farmId): string
    {
        $farm = \App\Models\Farm::find($farmId);
        $prefix = $farm ? strtoupper(substr($farm->name, 0, 3)) : 'VEH';
        
        $lastVehicle = Vehicle::where('farm_id', $farmId)
            ->where('vehicle_number', 'like', "{$prefix}-%")
            ->orderBy('id', 'desc')
            ->first();
        
        if ($lastVehicle) {
            $number = (int) substr($lastVehicle->vehicle_number, -6) + 1;
        } else {
            $number = 1;
        }
        
        return sprintf('%s-%06d', $prefix, $number);
    }

    /**
     * Generate shipment number
     */
    private function generateShipmentNumber(int $farmId): string
    {
        $farm = \App\Models\Farm::find($farmId);
        $prefix = $farm ? strtoupper(substr($farm->name, 0, 3)) : 'SHIP';
        
        $lastShipment = Shipment::where('farm_id', $farmId)
            ->where('shipment_number', 'like', "{$prefix}-%")
            ->orderBy('id', 'desc')
            ->first();
        
        if ($lastShipment) {
            $number = (int) substr($lastShipment->shipment_number, -6) + 1;
        } else {
            $number = 1;
        }
        
        return sprintf('%s-%06d', $prefix, $number);
    }

    /**
     * Generate route number
     */
    private function generateRouteNumber(int $farmId): string
    {
        $farm = \App\Models\Farm::find($farmId);
        $prefix = $farm ? strtoupper(substr($farm->name, 0, 3)) : 'ROUTE';
        
        $lastRoute = Route::where('farm_id', $farmId)
            ->where('route_number', 'like', "{$prefix}-%")
            ->orderBy('id', 'desc')
            ->first();
        
        if ($lastRoute) {
            $number = (int) substr($lastRoute->route_number, -6) + 1;
        } else {
            $number = 1;
        }
        
        return sprintf('%s-%06d', $prefix, $number);
    }

    /**
     * Generate driver number
     */
    private function generateDriverNumber(int $farmId): string
    {
        $farm = \App\Models\Farm::find($farmId);
        $prefix = $farm ? strtoupper(substr($farm->name, 0, 3)) : 'DRV';
        
        $lastDriver = Driver::where('farm_id', $farmId)
            ->where('driver_number', 'like', "{$prefix}-%")
            ->orderBy('id', 'desc')
            ->first();
        
        if ($lastDriver) {
            $number = (int) substr($lastDriver->driver_number, -6) + 1;
        } else {
            $number = 1;
        }
        
        return sprintf('%s-%06d', $prefix, $number);
    }

    /**
     * Generate maintenance number
     */
    private function generateMaintenanceNumber(int $farmId): string
    {
        $farm = \App\Models\Farm::find($farmId);
        $prefix = $farm ? strtoupper(substr($farm->name, 0, 3)) : 'MAINT';
        
        $lastMaintenance = VehicleMaintenance::where('farm_id', $farmId)
            ->where('maintenance_number', 'like', "{$prefix}-%")
            ->orderBy('id', 'desc')
            ->first();
        
        if ($lastMaintenance) {
            $number = (int) substr($lastMaintenance->maintenance_number, -6) + 1;
        } else {
            $number = 1;
        }
        
        return sprintf('%s-%06d', $prefix, $number);
    }
}

