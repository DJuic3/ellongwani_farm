<?php

namespace App\Http\Controllers;

use App\Services\LivestockService;
use App\Services\HorticultureService;
use App\Services\FinancialService;
use App\Services\AlertService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private LivestockService $livestockService,
        private HorticultureService $horticultureService,
        private FinancialService $financialService,
        private AlertService $alertService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Dashboard', [
                'noFarm' => true,
                'farmId' => null,
            ]);
        }

        $livestockStats = $this->livestockService->getFarmStatistics($farmId);
        $horticultureStats = $this->horticultureService->getFarmStatistics($farmId);
        $financialSummary = $this->financialService->getFinancialSummary($farmId);

        return Inertia::render('Dashboard', [
            'livestockStats' => $livestockStats,
            'horticultureStats' => $horticultureStats,
            'financialSummary' => $financialSummary,
            'financialTrend' => $this->financialService->getIncomeExpenseTrend($farmId),
            'financialCategoryBreakdown' => $this->financialService->getCategoryBreakdown($farmId),
            'accountSnapshot' => $this->financialService->getAccountSnapshot($farmId),
            'alerts' => $this->getActiveAlerts($farmId),
            'farmId' => $farmId,
        ]);
    }

    private function getActiveAlerts(int $farmId): array
    {
        // This would fetch active alerts
        return [];
    }
}
