<?php

namespace App\Http\Controllers;

use App\Services\LivestockService;
use App\Services\HorticultureService;
use App\Services\FinancialService;
use App\Services\AlertService;
use App\Services\WeatherService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private LivestockService $livestockService,
        private HorticultureService $horticultureService,
        private FinancialService $financialService,
        private AlertService $alertService,
        private WeatherService $weatherService,
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        $midlandsWeather = $this->weatherService->getMidlandsWeather();
        $midlandsForecast = $this->weatherService->getMidlandsForecast();

        if ($midlandsWeather && isset($midlandsWeather['wind_direction'])) {
            $midlandsWeather['wind_direction_cardinal'] = $this->weatherService->getWindDirection($midlandsWeather['wind_direction']);
        }
        
        if (!$farmId) {
            return Inertia::render('Dashboard', [
                'noFarm' => true,
                'farmId' => null,
                'midlandsWeather' => $midlandsWeather,
                'midlandsForecast' => $midlandsForecast,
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
            'midlandsWeather' => $midlandsWeather,
            'midlandsForecast' => $midlandsForecast,
        ]);
    }

    private function getActiveAlerts(int $farmId): array
    {
        // This would fetch active alerts
        return [];
    }
}
