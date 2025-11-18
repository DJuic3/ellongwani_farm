<?php

namespace App\Services;

use App\Models\Crop;
use App\Models\CropPlanting;
use App\Models\SoilHealthRecord;
use App\Models\IrrigationRecord;
use App\Models\PestDiseaseRecord;
use App\Models\YieldRecord;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class HorticultureService
{
    /**
     * Create a new crop
     */
    public function createCrop(array $data, int $farmId): Crop
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            return Crop::create($data);
        });
    }

    /**
     * Record crop planting
     */
    public function recordPlanting(array $data, int $farmId, int $cropId): CropPlanting
    {
        return DB::transaction(function () use ($data, $farmId, $cropId) {
            $data['farm_id'] = $farmId;
            $data['crop_id'] = $cropId;
            
            $planting = CropPlanting::create($data);
            
            // Update crop status
            $crop = Crop::find($cropId);
            $crop->update(['status' => 'planted']);
            
            return $planting;
        });
    }

    /**
     * Record soil health
     */
    public function recordSoilHealth(array $data, int $farmId, ?int $cropId = null): SoilHealthRecord
    {
        return DB::transaction(function () use ($data, $farmId, $cropId) {
            $data['farm_id'] = $farmId;
            if ($cropId) {
                $data['crop_id'] = $cropId;
            }
            
            return SoilHealthRecord::create($data);
        });
    }

    /**
     * Record irrigation
     */
    public function recordIrrigation(array $data, int $farmId, ?int $cropId = null): IrrigationRecord
    {
        return DB::transaction(function () use ($data, $farmId, $cropId) {
            $data['farm_id'] = $farmId;
            if ($cropId) {
                $data['crop_id'] = $cropId;
            }
            
            return IrrigationRecord::create($data);
        });
    }

    /**
     * Record pest or disease
     */
    public function recordPestDisease(array $data, int $farmId, ?int $cropId = null): PestDiseaseRecord
    {
        return DB::transaction(function () use ($data, $farmId, $cropId) {
            $data['farm_id'] = $farmId;
            if ($cropId) {
                $data['crop_id'] = $cropId;
            }
            
            $record = PestDiseaseRecord::create($data);
            
            // Could trigger alerts for critical severity
            if ($data['severity'] === 'critical') {
                // Trigger alert
            }
            
            return $record;
        });
    }

    /**
     * Record yield/harvest
     */
    public function recordYield(array $data, int $farmId, int $cropId, ?int $plantingId = null): YieldRecord
    {
        return DB::transaction(function () use ($data, $farmId, $cropId, $plantingId) {
            $data['farm_id'] = $farmId;
            $data['crop_id'] = $cropId;
            if ($plantingId) {
                $data['planting_id'] = $plantingId;
            }
            
            // Calculate yield per area if area is provided
            if (isset($data['yield_quantity']) && isset($data['area_harvested'])) {
                $data['yield_per_area'] = $data['yield_quantity'] / $data['area_harvested'];
            }
            
            $yield = YieldRecord::create($data);
            
            // Update crop status
            $crop = Crop::find($cropId);
            $crop->update(['status' => 'harvested']);
            
            return $yield;
        });
    }

    /**
     * Get crop statistics for a farm
     */
    public function getFarmStatistics(int $farmId): array
    {
        $crops = Crop::where('farm_id', $farmId)->get();
        
        return [
            'total_crops' => $crops->count(),
            'by_status' => $crops->groupBy('status')->map->count(),
            'total_area' => $crops->sum('area'),
            'yield_summary' => $this->getYieldSummary($farmId),
            'irrigation_summary' => $this->getIrrigationSummary($farmId),
        ];
    }

    /**
     * Get yield summary
     */
    private function getYieldSummary(int $farmId): array
    {
        $yields = YieldRecord::where('farm_id', $farmId)
            ->where('harvest_date', '>=', now()->subDays(90))
            ->get();

        return [
            'total_yield' => $yields->sum('yield_quantity'),
            'by_crop' => $yields->groupBy('crop_id')
                ->map(function ($records) {
                    return $records->sum('yield_quantity');
                }),
        ];
    }

    /**
     * Get irrigation summary
     */
    private function getIrrigationSummary(int $farmId): array
    {
        $irrigations = IrrigationRecord::where('farm_id', $farmId)
            ->where('irrigation_date', '>=', now()->subDays(30))
            ->get();

        return [
            'total_water' => $irrigations->sum('water_amount'),
            'total_irrigations' => $irrigations->count(),
            'by_method' => $irrigations->groupBy('irrigation_method')->map->count(),
        ];
    }
}

