<?php

namespace App\Http\Controllers\Livestock;

use App\Http\Controllers\Controller;
use App\Models\ProductionRecord;
use App\Models\Animal;
use App\Models\InventoryItem;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\IOFactory;

class ProductionRecordController extends Controller
{
    public function mortalityLog(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;

        if (!$farmId) {
            return Inertia::render('Livestock/ProductionRecords/MortalityLog', [
                'noFarm' => true,
                'records' => [
                    'data' => [],
                    'current_page' => 1,
                    'first_page_url' => null,
                    'from' => null,
                    'last_page' => 1,
                    'last_page_url' => null,
                    'links' => [],
                    'next_page_url' => null,
                    'path' => request()->url(),
                    'per_page' => 25,
                    'prev_page_url' => null,
                    'to' => null,
                    'total' => 0,
                ],
                'filters' => [
                    'month' => null,
                    'year' => null,
                ],
            ]);
        }

        $monthInput = $request->input('month');
        $yearInput = $request->input('year');
        $month = is_numeric($monthInput) ? (int) $monthInput : null;
        $year = is_numeric($yearInput) ? (int) $yearInput : null;

        $query = ProductionRecord::where('farm_id', $farmId)
            ->where('production_type', 'eggs')
            ->where(function ($q) {
                $q->whereNotNull('mortality')
                    ->orWhereNotNull('opening_stock')
                    ->orWhereNotNull('closing_balance');
            })
            ->with(['recordedBy:id,name'])
            ->orderBy('record_date', 'desc');

        if ($year !== null) {
            $query->whereYear('record_date', $year);
        }
        if ($month !== null) {
            $query->whereMonth('record_date', $month);
        }

        $records = (clone $query)
            ->paginate(25)
            ->withQueryString();

        $summaryQuery = clone $query;

        return Inertia::render('Livestock/ProductionRecords/MortalityLog', [
            'records' => $records,
            'filters' => [
                'month' => $month,
                'year' => $year,
            ],
            'summary' => [
                'entries' => (int) $summaryQuery->count(),
                'total_mortality' => (float) ((clone $summaryQuery)->sum('mortality') ?? 0),
                'latest_opening_stock' => (float) ((clone $summaryQuery)->orderBy('record_date', 'desc')->value('opening_stock') ?? 0),
                'latest_closing_balance' => (float) ((clone $summaryQuery)->orderBy('record_date', 'desc')->value('closing_balance') ?? 0),
            ],
        ]);
    }

    public function eggLog(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;

        if (!$farmId) {
            return Inertia::render('Livestock/ProductionRecords/EggLog', [
                'noFarm' => true,
                'records' => [
                    'data' => [],
                    'current_page' => 1,
                    'first_page_url' => null,
                    'from' => null,
                    'last_page' => 1,
                    'last_page_url' => null,
                    'links' => [],
                    'next_page_url' => null,
                    'path' => request()->url(),
                    'per_page' => 25,
                    'prev_page_url' => null,
                    'to' => null,
                    'total' => 0,
                ],
                'filters' => [
                    'month' => null,
                    'year' => null,
                ],
            ]);
        }

        $monthInput = $request->input('month');
        $yearInput = $request->input('year');
        $month = is_numeric($monthInput) ? (int) $monthInput : null;
        $year = is_numeric($yearInput) ? (int) $yearInput : null;

        $query = ProductionRecord::where('farm_id', $farmId)
            ->where('production_type', 'eggs')
            ->with(['recordedBy:id,name'])
            ->orderBy('record_date', 'desc');

        if ($year !== null) {
            $query->whereYear('record_date', $year);
        }
        if ($month !== null) {
            $query->whereMonth('record_date', $month);
        }

        $records = (clone $query)
            ->paginate(25)
            ->withQueryString();

        $summaryQuery = clone $query;

        return Inertia::render('Livestock/ProductionRecords/EggLog', [
            'records' => $records,
            'filters' => [
                'month' => $month,
                'year' => $year,
            ],
            'summary' => [
                'days' => (int) $summaryQuery->count(),
                'total_production' => (float) ((clone $summaryQuery)->sum('production') ?? 0),
                'total_breakages' => (float) ((clone $summaryQuery)->sum('breakages') ?? 0),
                'total_collected' => (float) ((clone $summaryQuery)->sum('total_eggs_collected') ?? 0),
                'total_mortality' => (float) ((clone $summaryQuery)->sum('mortality') ?? 0),
                'latest_closing_balance' => (float) ((clone $summaryQuery)->orderBy('record_date', 'desc')->value('closing_balance') ?? 0),
                'average_laying_percentage' => round((float) ((clone $summaryQuery)->avg('laying_percentage') ?? 0), 2),
            ],
        ]);
    }

    public function import(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;

        if (!$farmId) {
            return redirect()->route('production-records.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Livestock/ProductionRecords/Import', [
            'animals' => Animal::where('farm_id', $farmId)->get(['id', 'animal_id', 'name', 'quantity']),
        ]);
    }

    public function processImport(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt,xlsx,xls|max:10240',
            'animal_id' => 'nullable|exists:animals,id',
        ]);

        $farmId = $request->user()->current_farm_id;
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $animalId = $request->input('animal_id');
        if ($animalId) {
            $animal = Animal::where('farm_id', $farmId)->findOrFail((int) $animalId);
        } else {
            $animal = $this->getOrCreateDefaultEggImportAnimal((int) $farmId);
        }
        $file = $request->file('file');
        $rows = $this->extractImportRows($file);
        if (count($rows) < 2) {
            return back()->withErrors(['file' => 'Import file must contain a header row and at least one data row.']);
        }

        $headerRow = $rows[0];
        if (empty($headerRow)) {
            return back()->withErrors(['file' => 'Import file must contain a header row.']);
        }

        $headers = array_map(fn ($h) => strtolower(trim((string) $h)), $headerRow);
        $columnMap = [
            'date' => ['date', 'record_date', 'day'],
            'production' => ['production', 'eggs_production'],
            'breakages' => ['breakages', 'breakage', 'broken_eggs'],
            'total' => ['total', 'total_eggs_collected', 'total_eggs', 'eggs_collected'],
            'opening_stock' => ['opening_stock', 'opening stock', 'opening', 'opening_balance', 'opening balance'],
            'mortality' => ['mortality', 'deaths', 'dead'],
            'closing_balance' => ['closing_balance', 'closing balance', 'closing', 'stock_count', 'stock count'],
            'remarks' => ['remarks', 'remark', 'notes'],
            'signature' => ['signature', 'signed_by', 'signed', 'recorded_by'],
        ];

        $columnIndexes = [];
        foreach ($columnMap as $field => $possibleNames) {
            foreach ($possibleNames as $name) {
                $idx = array_search($name, $headers, true);
                if ($idx !== false) {
                    $columnIndexes[$field] = $idx;
                    break;
                }
            }
        }

        if (!isset($columnIndexes['date'])) {
            return back()->withErrors(['file' => 'File must contain a Date column.']);
        }

        $isMortalityOnlyImport =
            !isset($columnIndexes['production']) &&
            !isset($columnIndexes['total']) &&
            (isset($columnIndexes['mortality']) || isset($columnIndexes['opening_stock']) || isset($columnIndexes['closing_balance']));

        if (!$isMortalityOnlyImport && !isset($columnIndexes['production']) && !isset($columnIndexes['total'])) {
            return back()->withErrors(['file' => 'File must contain Production or Total Eggs column (or mortality stock columns for mortality-only import).']);
        }

        $created = 0;
        $updated = 0;
        $errors = [];
        $rowNumber = 1;
        $lastResolvedDate = null;

        DB::beginTransaction();
        try {
            for ($i = 1; $i < count($rows); $i++) {
                $row = $rows[$i];
                $rowNumber = $i + 1;
                if (empty(array_filter($row, fn ($v) => trim((string) $v) !== ''))) {
                    continue;
                }

                $rawDate = $row[$columnIndexes['date']] ?? null;
                $recordDate = $this->parseImportDate($rawDate);
                if ($recordDate === null && $this->isDittoDateMarker($rawDate) && $lastResolvedDate !== null) {
                    $recordDate = $lastResolvedDate;
                }
                if (!$recordDate) {
                    $errors[] = "Row {$rowNumber}: invalid date";
                    continue;
                }
                $lastResolvedDate = $recordDate;

                $production = isset($columnIndexes['production'])
                    ? $this->parseImportNumber($row[$columnIndexes['production']] ?? null)
                    : null;
                $breakages = isset($columnIndexes['breakages'])
                    ? $this->parseImportNumber($row[$columnIndexes['breakages']] ?? null)
                    : 0;
                $total = isset($columnIndexes['total'])
                    ? $this->parseImportNumber($row[$columnIndexes['total']] ?? null)
                    : null;
                $signedBy = isset($columnIndexes['signature'])
                    ? trim((string) ($row[$columnIndexes['signature']] ?? ''))
                    : null;
                $openingStock = isset($columnIndexes['opening_stock'])
                    ? $this->parseImportNumber($row[$columnIndexes['opening_stock']] ?? null)
                    : null;
                $mortality = isset($columnIndexes['mortality'])
                    ? $this->parseImportNumber($row[$columnIndexes['mortality']] ?? null)
                    : null;
                $closingBalance = isset($columnIndexes['closing_balance'])
                    ? $this->parseImportNumber($row[$columnIndexes['closing_balance']] ?? null)
                    : null;
                $remarks = isset($columnIndexes['remarks'])
                    ? trim((string) ($row[$columnIndexes['remarks']] ?? ''))
                    : null;

                $payload = [
                    'farm_id' => $farmId,
                    'animal_id' => $animal->id,
                    'record_date' => $recordDate,
                    'production_type' => 'eggs',
                    'unit' => 'pieces',
                    'production' => $production,
                    'breakages' => $breakages,
                    'total_eggs_collected' => $total,
                    'quality_grade' => null,
                    'notes' => null,
                    'recorded_by' => $request->user()->id,
                    'signed_by' => $signedBy !== '' ? $signedBy : null,
                    'opening_stock' => $openingStock,
                    'mortality' => $mortality,
                    'closing_balance' => $closingBalance,
                    'remarks' => $remarks !== '' ? $remarks : null,
                ];

                if ($isMortalityOnlyImport) {
                    $production = 0;
                    $breakages = 0;
                    $total = 0;
                    $payload['production'] = 0;
                    $payload['breakages'] = 0;
                    $payload['total_eggs_collected'] = 0;
                }

                $payload = $this->normalizeEggMetrics($payload, $animal);

                $existing = ProductionRecord::where('farm_id', $farmId)
                    ->where('animal_id', $animal->id)
                    ->where('production_type', 'eggs')
                    ->whereDate('record_date', $recordDate)
                    ->first();

                if ($existing) {
                    $oldType = $existing->production_type;
                    $oldTotal = $existing->total_eggs_collected;
                    $existing->update($payload);
                    $this->syncEggInventoryFromChange(
                        farmId: (int) $farmId,
                        oldType: $oldType,
                        newType: $existing->production_type,
                        oldTotal: $oldTotal,
                        newTotal: $existing->total_eggs_collected
                    );
                    $updated++;
                } else {
                    $createdRecord = ProductionRecord::create($payload);
                    $this->syncEggInventoryFromChange(
                        farmId: (int) $farmId,
                        oldType: null,
                        newType: $createdRecord->production_type,
                        oldTotal: null,
                        newTotal: $createdRecord->total_eggs_collected
                    );
                    $created++;
                }
            }

            DB::commit();

            $message = "Import complete: {$created} created, {$updated} updated.";
            if (!empty($errors)) {
                $message .= ' Skipped rows: ' . implode('; ', array_slice($errors, 0, 10));
            }

            $redirectRoute = $isMortalityOnlyImport
                ? 'production-records.mortality-log'
                : 'production-records.egg-log';

            return redirect()->route($redirectRoute)
                ->with('success', $message);
        } catch (\Throwable $e) {
            DB::rollBack();
            return back()->withErrors(['file' => 'Import failed: ' . $e->getMessage()]);
        }
    }

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Livestock/ProductionRecords/Index', [
                'noFarm' => true,
                'productionRecords' => [
                    'data' => [],
                    'current_page' => 1,
                    'first_page_url' => null,
                    'from' => null,
                    'last_page' => 1,
                    'last_page_url' => null,
                    'links' => [],
                    'next_page_url' => null,
                    'path' => request()->url(),
                    'per_page' => 15,
                    'prev_page_url' => null,
                    'to' => null,
                    'total' => 0,
                ],
            ]);
        }
        
        $filters = $request->only(['search', 'production_type', 'from_date', 'to_date']);
        
        $baseQuery = ProductionRecord::where('farm_id', $farmId);
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $productionRecords = $filteredQuery
            ->with(['animal'])
            ->latest('record_date')
            ->paginate(15)
            ->withQueryString();

        // Calculate stats (always from full dataset, not filtered)
        $stats = [
            'total_records' => ProductionRecord::where('farm_id', $farmId)->count(),
            'total_production' => (float) (ProductionRecord::where('farm_id', $farmId)->sum('quantity') ?? 0),
            'by_type' => ProductionRecord::where('farm_id', $farmId)
                ->select('production_type', DB::raw('sum(quantity) as total'))
                ->groupBy('production_type')
                ->pluck('total', 'production_type')
                ->toArray(),
            'recent_records' => ProductionRecord::where('farm_id', $farmId)
                ->where('record_date', '>=', now()->subDays(30))
                ->count(),
        ];

        $productionTypeOptions = [
            ['value' => 'milk', 'label' => 'Milk'],
            ['value' => 'eggs', 'label' => 'Eggs'],
            ['value' => 'meat', 'label' => 'Meat'],
            ['value' => 'wool', 'label' => 'Wool'],
            ['value' => 'honey', 'label' => 'Honey'],
            ['value' => 'other', 'label' => 'Other'],
        ];

        return Inertia::render('Livestock/ProductionRecords/Index', [
            'productionRecords' => $productionRecords,
            'stats' => $stats,
            'filters' => $filters,
            'productionTypeOptions' => $productionTypeOptions,
        ]);
    }

    private function applyFilters($query, array $filters)
    {
        return $query
            ->when($filters['search'] ?? null, function ($q, $value) {
                $q->whereHas('animal', function ($animalQuery) use ($value) {
                    $animalQuery->where('name', 'like', '%' . $value . '%')
                        ->orWhere('animal_id', 'like', '%' . $value . '%');
                });
            })
            ->when($filters['production_type'] ?? null, function ($q, $value) {
                $q->where('production_type', $value);
            })
            ->when($filters['from_date'] ?? null, function ($q, $value) {
                $q->where('record_date', '>=', $value);
            })
            ->when($filters['to_date'] ?? null, function ($q, $value) {
                $q->where('record_date', '<=', $value);
            });
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('production-records.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Livestock/ProductionRecords/Create', [
            'animals' => Animal::where('farm_id', $farmId)->get(['id', 'animal_id', 'name', 'type', 'quantity']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'animal_id' => 'required|exists:animals,id',
            'record_date' => 'required|date',
            'production_type' => 'required|in:milk,eggs,meat,wool,honey,other',
            'quantity' => 'nullable|numeric|min:0',
            'unit' => 'required|string|max:20',
            'total_eggs_collected' => 'nullable|numeric|min:0',
            'breakages' => 'nullable|numeric|min:0',
            'production' => 'nullable|numeric|min:0',
            'laying_percentage' => 'nullable|numeric|min:0|max:100',
            'signed_by' => 'nullable|string|max:255',
            'opening_stock' => 'nullable|numeric|min:0',
            'mortality' => 'nullable|numeric|min:0',
            'closing_balance' => 'nullable|numeric|min:0',
            'remarks' => 'nullable|string',
            'quality_grade' => 'nullable|in:excellent,good,fair,poor',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $animal = Animal::where('farm_id', $farmId)->findOrFail($validated['animal_id']);

        if ($validated['production_type'] === 'eggs') {
            $validated = $this->normalizeEggMetrics($validated, $animal);
        } else {
            $validated['quantity'] = $validated['quantity'] ?? 0;
            $validated['total_eggs_collected'] = null;
            $validated['breakages'] = null;
            $validated['production'] = null;
            $validated['laying_percentage'] = null;
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $productionRecord = ProductionRecord::create($validated);
        $this->syncEggInventoryFromChange(
            farmId: (int) $farmId,
            oldType: null,
            newType: $productionRecord->production_type,
            oldTotal: null,
            newTotal: $productionRecord->total_eggs_collected
        );

        event(new DataUpdated($farmId, 'production_record', ['id' => $productionRecord->id]));

        return redirect()->route('production-records.show', $productionRecord->id)
            ->with('success', 'Production record created successfully.');
    }

    public function show(ProductionRecord $productionRecord): Response
    {
        $productionRecord->load(['animal', 'recordedBy']);

        return Inertia::render('Livestock/ProductionRecords/Show', [
            'productionRecord' => $productionRecord,
        ]);
    }

    public function edit(ProductionRecord $productionRecord): Response
    {
        $productionRecord->load('animal');
        
        return Inertia::render('Livestock/ProductionRecords/Edit', [
            'productionRecord' => $productionRecord,
            'animals' => Animal::where('farm_id', $productionRecord->farm_id)->get(['id', 'animal_id', 'name', 'type', 'quantity']),
        ]);
    }

    public function update(Request $request, ProductionRecord $productionRecord)
    {
        $oldType = $productionRecord->production_type;
        $oldTotal = $productionRecord->total_eggs_collected;

        $validated = $request->validate([
            'animal_id' => 'required|exists:animals,id',
            'record_date' => 'required|date',
            'production_type' => 'required|in:milk,eggs,meat,wool,honey,other',
            'quantity' => 'nullable|numeric|min:0',
            'unit' => 'required|string|max:20',
            'total_eggs_collected' => 'nullable|numeric|min:0',
            'breakages' => 'nullable|numeric|min:0',
            'production' => 'nullable|numeric|min:0',
            'laying_percentage' => 'nullable|numeric|min:0|max:100',
            'signed_by' => 'nullable|string|max:255',
            'opening_stock' => 'nullable|numeric|min:0',
            'mortality' => 'nullable|numeric|min:0',
            'closing_balance' => 'nullable|numeric|min:0',
            'remarks' => 'nullable|string',
            'quality_grade' => 'nullable|in:excellent,good,fair,poor',
            'notes' => 'nullable|string',
        ]);

        $animal = Animal::where('farm_id', $productionRecord->farm_id)->findOrFail($validated['animal_id']);

        if ($validated['production_type'] === 'eggs') {
            $validated = $this->normalizeEggMetrics($validated, $animal);
        } else {
            $validated['quantity'] = $validated['quantity'] ?? 0;
            $validated['total_eggs_collected'] = null;
            $validated['breakages'] = null;
            $validated['production'] = null;
            $validated['laying_percentage'] = null;
        }

        $productionRecord->update($validated);
        $this->syncEggInventoryFromChange(
            farmId: (int) $productionRecord->farm_id,
            oldType: $oldType,
            newType: $productionRecord->production_type,
            oldTotal: $oldTotal,
            newTotal: $productionRecord->total_eggs_collected
        );

        event(new DataUpdated($productionRecord->farm_id, 'production_record', ['id' => $productionRecord->id]));

        return redirect()->route('production-records.show', $productionRecord->id)
            ->with('success', 'Production record updated successfully.');
    }

    public function destroy(ProductionRecord $productionRecord)
    {
        $this->syncEggInventoryFromChange(
            farmId: (int) $productionRecord->farm_id,
            oldType: $productionRecord->production_type,
            newType: null,
            oldTotal: $productionRecord->total_eggs_collected,
            newTotal: null
        );
        $productionRecord->delete();

        return redirect()->route('production-records.index')
            ->with('success', 'Production record deleted successfully.');
    }

    private function normalizeEggMetrics(array $validated, Animal $animal): array
    {
        $production = isset($validated['production']) ? (float) $validated['production'] : null;
        $breakages = isset($validated['breakages']) ? (float) $validated['breakages'] : 0.0;
        $totalCollected = isset($validated['total_eggs_collected']) ? (float) $validated['total_eggs_collected'] : null;
        $quantity = isset($validated['quantity']) ? (float) $validated['quantity'] : null;

        if ($production !== null) {
            $totalCollected = $production + $breakages;
        } elseif ($totalCollected !== null) {
            $production = max($totalCollected - $breakages, 0);
        } elseif ($quantity !== null) {
            $totalCollected = $quantity;
            $production = max($totalCollected - $breakages, 0);
        } else {
            $production = 0.0;
            $totalCollected = $breakages;
        }

        $validated['unit'] = 'pieces';
        $validated['production'] = $production;
        $validated['breakages'] = $breakages;
        $validated['total_eggs_collected'] = $totalCollected;
        $validated['quantity'] = $totalCollected;

        $openingStock = isset($validated['opening_stock']) ? (float) $validated['opening_stock'] : null;
        $mortality = isset($validated['mortality']) ? (float) $validated['mortality'] : 0.0;
        $closingBalance = isset($validated['closing_balance']) ? (float) $validated['closing_balance'] : null;

        if ($openingStock !== null) {
            $closingBalance = max($openingStock - $mortality, 0);
        } elseif ($closingBalance !== null) {
            $openingStock = $closingBalance + $mortality;
        }

        $validated['opening_stock'] = $openingStock;
        $validated['mortality'] = $mortality;
        $validated['closing_balance'] = $closingBalance;

        $flockSize = (int) ($closingBalance ?? $animal->quantity ?? 0);
        $validated['laying_percentage'] = $flockSize > 0
            ? round(($totalCollected / $flockSize) * 100, 2)
            : null;

        return $validated;
    }

    private function parseImportDate(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $raw = trim((string) $value);
        if ($raw === '') {
            return null;
        }

        $formats = ['Y-m-d', 'd/m/Y', 'd/m/y', 'd-m-Y', 'd-m-y', 'Y/m/d', 'm/d/Y', 'm/d/y'];
        foreach ($formats as $format) {
            $date = \DateTime::createFromFormat($format, $raw);
            if ($date !== false) {
                return $date->format('Y-m-d');
            }
        }

        $timestamp = strtotime($raw);
        return $timestamp !== false ? date('Y-m-d', $timestamp) : null;
    }

    private function parseImportNumber(mixed $value): ?float
    {
        if ($value === null) {
            return null;
        }

        $clean = trim((string) $value);
        if ($clean === '') {
            return null;
        }

        $clean = preg_replace('/[^\d.,-]/', '', $clean);
        $clean = str_replace(',', '.', $clean);

        return is_numeric($clean) ? (float) $clean : null;
    }

    private function extractImportRows(UploadedFile $file): array
    {
        $extension = strtolower($file->getClientOriginalExtension());

        if (in_array($extension, ['xlsx', 'xls'], true)) {
            $spreadsheet = IOFactory::load($file->getRealPath());
            return $spreadsheet->getActiveSheet()->toArray();
        }

        $rows = [];
        $handle = fopen($file->getRealPath(), 'r');
        if ($handle === false) {
            return [];
        }

        while (($row = fgetcsv($handle)) !== false) {
            $rows[] = $row;
        }
        fclose($handle);

        return $rows;
    }

    private function isDittoDateMarker(mixed $value): bool
    {
        if ($value === null) {
            return false;
        }

        $normalized = strtolower(trim((string) $value));
        return in_array($normalized, ['"', "''", '""', 'ditto', 'same'], true);
    }

    private function getOrCreateDefaultEggImportAnimal(int $farmId): Animal
    {
        $existing = Animal::where('farm_id', $farmId)
            ->where(function ($q) {
                $q->where('breed', 'eggs')
                    ->orWhere('name', 'Egg Production Batch');
            })
            ->orderByDesc('id')
            ->first();

        if ($existing) {
            return $existing;
        }

        return Animal::create([
            'farm_id' => $farmId,
            'name' => 'Egg Production Batch',
            'type' => 'other',
            'breed' => 'eggs',
            'status' => 'active',
            'quantity' => 0,
            'notes' => 'Auto-created for egg/mortality import',
        ]);
    }

    private function syncEggInventoryFromChange(
        int $farmId,
        ?string $oldType,
        ?string $newType,
        mixed $oldTotal,
        mixed $newTotal
    ): void {
        $oldEggs = $oldType === 'eggs' ? (float) ($oldTotal ?? 0) : 0.0;
        $newEggs = $newType === 'eggs' ? (float) ($newTotal ?? 0) : 0.0;
        $delta = $newEggs - $oldEggs;

        if (abs($delta) < 0.0001) {
            return;
        }

        $inventory = $this->getOrCreateEggInventoryItem($farmId);
        $nextQuantity = max(((float) $inventory->quantity) + $delta, 0);
        $inventory->update(['quantity' => $nextQuantity]);
    }

    private function getOrCreateEggInventoryItem(int $farmId): InventoryItem
    {
        return InventoryItem::firstOrCreate(
            [
                'farm_id' => $farmId,
                'name' => 'Egg Production Stock',
                'category' => 'eggs',
            ],
            [
                'unit' => 'pieces',
                'quantity' => 0,
                'currency' => 'USD',
                'is_sellable' => true,
                'notes' => 'Auto-managed from egg production records.',
            ]
        );
    }
}
