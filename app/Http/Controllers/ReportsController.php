<?php

namespace App\Http\Controllers;

use App\Services\LivestockService;
use App\Services\HorticultureService;
use App\Services\FinancialService;
use App\Models\Animal;
use App\Models\Crop;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;

class ReportsController extends Controller
{
    public function __construct(
        private LivestockService $livestockService,
        private HorticultureService $horticultureService,
        private FinancialService $financialService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Reports/Index', [
                'noFarm' => true,
            ]);
        }

        // Get date range (default to last 12 months)
        $startDate = $request->input('start_date', now()->subMonths(12)->startOfMonth());
        $endDate = $request->input('end_date', now()->endOfMonth());

        return Inertia::render('Reports/Index', [
            'livestockStats' => $this->livestockService->getFarmStatistics($farmId),
            'horticultureStats' => $this->horticultureService->getFarmStatistics($farmId),
            'financialSummary' => $this->financialService->getFinancialSummary($farmId, Carbon::parse($startDate), Carbon::parse($endDate)),
            'livestockTrends' => $this->getLivestockTrends($farmId, $startDate, $endDate),
            'cropTrends' => $this->getCropTrends($farmId, $startDate, $endDate),
            'financialTrends' => $this->getFinancialTrends($farmId, $startDate, $endDate),
            'productionData' => $this->getProductionData($farmId, $startDate, $endDate),
            'startDate' => $startDate,
            'endDate' => $endDate,
        ]);
    }

    private function getLivestockTrends(int $farmId, string $startDate, string $endDate): array
    {
        $animals = Animal::where('farm_id', $farmId)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->get()
            ->groupBy(function ($animal) {
                return Carbon::parse($animal->created_at)->format('Y-m');
            })
            ->map->count();

        return [
            'labels' => $animals->keys()->toArray(),
            'data' => $animals->values()->toArray(),
        ];
    }

    private function getCropTrends(int $farmId, string $startDate, string $endDate): array
    {
        $crops = Crop::where('farm_id', $farmId)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->get()
            ->groupBy(function ($crop) {
                return Carbon::parse($crop->created_at)->format('Y-m');
            })
            ->map->count();

        return [
            'labels' => $crops->keys()->toArray(),
            'data' => $crops->values()->toArray(),
        ];
    }

    private function getFinancialTrends(int $farmId, string $startDate, string $endDate): array
    {
        $transactions = Transaction::where('farm_id', $farmId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->get()
            ->groupBy(function ($transaction) {
                return Carbon::parse($transaction->transaction_date)->format('Y-m');
            });

        $income = $transactions->map(function ($group) {
            return $group->where('type', 'income')->sum('amount');
        });

        $expenses = $transactions->map(function ($group) {
            return $group->where('type', 'expense')->sum('amount');
        });

        return [
            'labels' => $income->keys()->toArray(),
            'income' => $income->values()->toArray(),
            'expenses' => $expenses->values()->toArray(),
        ];
    }

    private function getProductionData(int $farmId, string $startDate, string $endDate): array
    {
        // This would query production records
        // For now, return sample structure
        return [
            'milk' => [],
            'eggs' => [],
            'meat' => [],
            'crops' => [],
        ];
    }
}
