<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\Currency;
use App\Models\FinancialAccount;
use App\Models\JournalEntry;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class JournalEntryController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        $filters = $request->only(['search', 'status', 'from_date', 'to_date']);

        if (!$farmId) {
            return Inertia::render('Financial/JournalEntries/Index', [
                'noFarm' => true,
                'entries' => [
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
                'filters' => $filters,
            ]);
        }

        $entriesQuery = JournalEntry::where('farm_id', $farmId);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $entriesQuery->where(function ($query) use ($search) {
                $query->where('description', 'like', "%{$search}%")
                    ->orWhere('reference_number', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['status'])) {
            $entriesQuery->where('status', $filters['status']);
        }

        if (!empty($filters['from_date'])) {
            $entriesQuery->whereDate('entry_date', '>=', $filters['from_date']);
        }

        if (!empty($filters['to_date'])) {
            $entriesQuery->whereDate('entry_date', '<=', $filters['to_date']);
        }

        $entries = $entriesQuery
            ->withCount('lines')
            ->withSum('lines as total_debits_usd', 'debit_usd')
            ->withSum('lines as total_credits_usd', 'credit_usd')
            ->latest('entry_date')
            ->paginate(15)
            ->withQueryString();

        $this->attachSaleReferences($entries, $farmId);

        return Inertia::render('Financial/JournalEntries/Index', [
            'entries' => $entries,
            'filters' => $filters,
            'statusOptions' => [
                ['value' => 'posted', 'label' => 'Posted'],
                ['value' => 'draft', 'label' => 'Draft'],
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;

        if (!$farmId) {
            return redirect()->route('journal-entries.index')
                ->with('error', 'Please select a farm first.');
        }

        $accounts = FinancialAccount::where('farm_id', $farmId)
            ->where('is_active', true)
            ->orderBy('account_name')
            ->get(['id', 'account_name', 'currency', 'account_type']);

        $currencies = Currency::where('is_active', true)
            ->orderBy('code')
            ->get(['code', 'name', 'rate_to_usd']);

        return Inertia::render('Financial/JournalEntries/Create', [
            'accounts' => $accounts,
            'currencies' => $currencies,
        ]);
    }

    public function store(Request $request)
    {
        $farmId = $request->user()->current_farm_id;

        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated = $request->validate([
            'entry_date' => 'required|date',
            'reference_number' => 'nullable|string|max:255',
            'description' => 'required|string|max:255',
            'status' => 'nullable|in:draft,posted',
            'lines' => 'required|array|min:2',
            'lines.*.financial_account_id' => 'required|exists:financial_accounts,id',
            'lines.*.line_description' => 'nullable|string|max:255',
            'lines.*.debit_amount' => 'nullable|numeric|min:0',
            'lines.*.credit_amount' => 'nullable|numeric|min:0',
            'lines.*.currency' => 'required|string|size:3',
        ]);

        $accountIds = collect($validated['lines'])->pluck('financial_account_id')->unique()->values();
        $validAccountCount = FinancialAccount::where('farm_id', $farmId)
            ->whereIn('id', $accountIds)
            ->count();

        if ($validAccountCount !== $accountIds->count()) {
            return back()->withErrors(['lines' => 'One or more selected accounts do not belong to the active farm.']);
        }

        $rateMap = Currency::where('is_active', true)
            ->pluck('rate_to_usd', 'code')
            ->mapWithKeys(fn ($rate, $code) => [strtoupper((string) $code) => (float) $rate])
            ->toArray();

        $rateMap['USD'] = $rateMap['USD'] ?? 1.0;

        $preparedLines = [];
        $totalDebitsUsd = 0.0;
        $totalCreditsUsd = 0.0;

        foreach ($validated['lines'] as $index => $line) {
            $debit = (float) ($line['debit_amount'] ?? 0);
            $credit = (float) ($line['credit_amount'] ?? 0);

            if (($debit > 0 && $credit > 0) || ($debit <= 0 && $credit <= 0)) {
                return back()->withErrors(['lines' => 'Each line must contain either a debit or a credit amount.']);
            }

            $currency = strtoupper((string) $line['currency']);
            $rateToUsd = (float) ($rateMap[$currency] ?? 0);
            if ($rateToUsd <= 0) {
                return back()->withErrors(['lines' => "Missing or invalid USD rate for currency {$currency}."]);
            }

            $debitUsd = $debit > 0 ? ($debit / $rateToUsd) : 0.0;
            $creditUsd = $credit > 0 ? ($credit / $rateToUsd) : 0.0;

            $totalDebitsUsd += $debitUsd;
            $totalCreditsUsd += $creditUsd;

            $preparedLines[] = [
                'financial_account_id' => (int) $line['financial_account_id'],
                'line_description' => $line['line_description'] ?? null,
                'debit_amount' => $debit,
                'credit_amount' => $credit,
                'currency' => $currency,
                'rate_to_usd' => $rateToUsd,
                'debit_usd' => round($debitUsd, 2),
                'credit_usd' => round($creditUsd, 2),
                'line_order' => $index,
            ];
        }

        if (abs($totalDebitsUsd - $totalCreditsUsd) > 0.01) {
            return back()->withErrors([
                'lines' => 'Journal entry is not balanced. Total debits and credits must match in USD equivalent.',
            ]);
        }

        DB::transaction(function () use ($validated, $request, $farmId, $preparedLines) {
            $entry = JournalEntry::create([
                'farm_id' => $farmId,
                'entry_date' => $validated['entry_date'],
                'reference_number' => $validated['reference_number'] ?? null,
                'description' => $validated['description'],
                'status' => $validated['status'] ?? 'posted',
                'recorded_by' => $request->user()->id,
                'posted_at' => ($validated['status'] ?? 'posted') === 'posted' ? now() : null,
            ]);

            foreach ($preparedLines as $line) {
                $entry->lines()->create($line);
            }
        });

        return redirect()->route('journal-entries.index')
            ->with('success', 'Journal entry created successfully.');
    }

    public function show(Request $request, JournalEntry $journalEntry): Response
    {
        $farmId = $request->user()->current_farm_id;
        abort_unless($journalEntry->farm_id === $farmId, 403);

        $journalEntry->load(['lines.financialAccount', 'recordedBy:id,name']);

        return Inertia::render('Financial/JournalEntries/Show', [
            'entry' => $journalEntry,
        ]);
    }

    private function attachSaleReferences($paginator, int $farmId): void
    {
        $collection = $paginator->getCollection();
        if ($collection->isEmpty()) {
            return;
        }

        $saleNumbers = $collection
            ->pluck('reference_number')
            ->filter(fn ($reference) => filled($reference) && str_starts_with((string) $reference, 'SALE-'))
            ->unique()
            ->values();

        if ($saleNumbers->isEmpty()) {
            return;
        }

        $sales = Sale::where('farm_id', $farmId)
            ->whereIn('sale_number', $saleNumbers)
            ->get(['id', 'sale_number'])
            ->keyBy('sale_number');

        $collection->transform(function ($entry) use ($sales) {
            $reference = $entry->reference_number;
            if ($reference && isset($sales[$reference])) {
                $entry->sale_id = $sales[$reference]->id;
            }

            return $entry;
        });
    }
}
