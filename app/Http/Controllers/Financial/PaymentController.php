<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Invoice;
use App\Models\FinancialAccount;
use App\Models\InventoryItem;
use App\Services\FinancialService;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    public function __construct(
        private FinancialService $financialService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Financial/Payments/Index', [
                'noFarm' => true,
                'payments' => [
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
        
        $filters = $request->only(['search', 'payment_method', 'status', 'from_date', 'to_date']);
        
        $baseQuery = Payment::where('farm_id', $farmId)
            ->with(['financialAccount']);
        
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $payments = $filteredQuery
            ->latest('payment_date')
            ->paginate(15)
            ->withQueryString();

        // Calculate stats from base query (unfiltered)
        $stats = [
            'total_payments' => Payment::where('farm_id', $farmId)->count(),
            'total_amount' => (float) (Payment::where('farm_id', $farmId)->sum('amount') ?? 0),
            'completed_payments' => Payment::where('farm_id', $farmId)
                ->where('status', 'completed')
                ->count(),
            'pending_payments' => Payment::where('farm_id', $farmId)
                ->where('status', 'pending')
                ->count(),
            'by_method' => Payment::where('farm_id', $farmId)
                ->selectRaw('payment_method, count(*) as count')
                ->groupBy('payment_method')
                ->pluck('count', 'payment_method')
                ->toArray(),
        ];

        return Inertia::render('Financial/Payments/Index', [
            'payments' => $payments,
            'stats' => $stats,
            'filters' => $filters,
            'paymentMethodOptions' => [
                ['value' => 'cash', 'label' => 'Cash'],
                ['value' => 'check', 'label' => 'Check'],
                ['value' => 'card', 'label' => 'Card'],
                ['value' => 'bank_transfer', 'label' => 'Bank Transfer'],
                ['value' => 'mobile_money', 'label' => 'Mobile Money'],
                ['value' => 'stripe', 'label' => 'Stripe'],
                ['value' => 'paypal', 'label' => 'PayPal'],
                ['value' => 'other', 'label' => 'Other'],
            ],
            'statusOptions' => [
                ['value' => 'pending', 'label' => 'Pending'],
                ['value' => 'completed', 'label' => 'Completed'],
                ['value' => 'failed', 'label' => 'Failed'],
                ['value' => 'refunded', 'label' => 'Refunded'],
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('payments.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Financial/Payments/Create', [
            'invoices' => Invoice::where('farm_id', $farmId)->get(),
            'accounts' => FinancialAccount::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'invoice_id' => 'nullable|exists:invoices,id',
            'financial_account_id' => 'nullable|exists:financial_accounts,id',
            'payment_date' => 'required|date',
            'amount' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'payment_method' => 'required|in:cash,check,card,bank_transfer,mobile_money,stripe,paypal,other',
            'transaction_id' => 'nullable|string|max:255',
            'status' => 'required|in:pending,completed,failed,refunded',
            'reference_number' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $payment = Payment::create($validated);

        event(new DataUpdated($farmId, 'payment', ['id' => $payment->id]));

        return redirect()->route('payments.show', $payment->id)
            ->with('success', 'Payment created successfully.');
    }

    public function show(Payment $payment): Response
    {
        $payment->load(['invoice', 'financialAccount', 'recordedBy']);

        return Inertia::render('Financial/Payments/Show', [
            'payment' => $payment,
        ]);
    }

    public function edit(Payment $payment): Response
    {
        $payment->load(['invoice', 'financialAccount']);
        
        return Inertia::render('Financial/Payments/Edit', [
            'payment' => $payment,
            'invoices' => Invoice::where('farm_id', $payment->farm_id)->get(),
            'accounts' => FinancialAccount::where('farm_id', $payment->farm_id)->get(),
        ]);
    }

    public function update(Request $request, Payment $payment)
    {
        $validated = $request->validate([
            'invoice_id' => 'nullable|exists:invoices,id',
            'financial_account_id' => 'nullable|exists:financial_accounts,id',
            'payment_date' => 'required|date',
            'amount' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'payment_method' => 'required|in:cash,check,card,bank_transfer,mobile_money,stripe,paypal,other',
            'transaction_id' => 'nullable|string|max:255',
            'status' => 'required|in:pending,completed,failed,refunded',
            'reference_number' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $payment->update($validated);

        event(new DataUpdated($payment->farm_id, 'payment', ['id' => $payment->id]));

        return redirect()->route('payments.show', $payment->id)
            ->with('success', 'Payment updated successfully.');
    }

    public function destroy(Payment $payment)
    {
        $payment->delete();

        return redirect()->route('payments.index')
            ->with('success', 'Payment deleted successfully.');
    }

    public function import(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('payments.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Financial/Payments/Import');
    }

    public function processImport(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls|max:10240', // 10MB max
            'payment_method' => 'nullable|in:cash,check,card,bank_transfer,mobile_money,stripe,paypal,other',
            'currency' => 'nullable|string|size:3',
            'status' => 'nullable|in:pending,completed,failed,refunded',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        try {
            $file = $request->file('file');
            $spreadsheet = IOFactory::load($file->getRealPath());
            $worksheet = $spreadsheet->getActiveSheet();
            $rows = $worksheet->toArray();

            if (count($rows) < 2) {
                return back()->withErrors(['file' => 'Excel file must contain at least a header row and one data row.']);
            }

            // Get header row (first row)
            $headers = array_map('strtolower', array_map('trim', $rows[0]));
            
            // Map common column names to payment fields
            $columnMap = [
                'date' => ['date', 'payment_date', 'transaction_date', 'paid_date'],
                'amount' => ['amount', 'total', 'total cost', 'total_cost', 'cost', 'price', 'value'],
                'item' => ['item', 'description', 'product', 'name'],
                'quantity' => ['quantity', 'qty', 'qty.', 'amount_qty'],
                'unit_cost' => ['unit cost', 'unit_cost', 'unit price', 'unit_price', 'price per unit'],
                'description' => ['description', 'notes', 'details', 'memo', 'comment'],
                'balance' => ['balance', 'account_balance', 'remaining_balance'],
                'reference' => ['reference', 'reference_number', 'ref', 'ref_number', 'receipt'],
                'transaction_id' => ['transaction_id', 'transaction', 'trans_id', 'txn_id'],
            ];

            $columnIndexes = [];
            foreach ($columnMap as $field => $possibleNames) {
                foreach ($possibleNames as $name) {
                    $index = array_search($name, $headers);
                    if ($index !== false) {
                        $columnIndexes[$field] = $index;
                        break;
                    }
                }
            }

            if (!isset($columnIndexes['date']) || !isset($columnIndexes['amount'])) {
                return back()->withErrors(['file' => 'Excel file must contain Date and Amount columns.']);
            }

            $imported = 0;
            $errors = [];
            $defaultPaymentMethod = $request->input('payment_method', 'other');
            $defaultCurrency = $request->input('currency', 'USD');
            $defaultStatus = $request->input('status', 'completed');
            $summaryByDay = [];
            $summaryTotals = [
                'payments_created' => 0,
                'rows_processed' => 0,
                'rows_skipped' => 0,
                'total_amount' => 0.0,
                'inventory_amount' => 0.0,
                'direct_expense_amount' => 0.0,
                'inventory_lines' => 0,
                'direct_expense_lines' => 0,
            ];

            DB::beginTransaction();

            try {
                // Group rows by date so each day becomes one Payment + one Transaction
                $groups = [];

                for ($i = 1; $i < count($rows); $i++) {
                    $row = $rows[$i];

                    if (empty(array_filter($row))) {
                        continue;
                    }

                    $paymentDate = $this->parseDate($row[$columnIndexes['date']] ?? null);
                    $amount = $this->parseAmount($row[$columnIndexes['amount']] ?? null);

                    if (!$paymentDate || !$amount) {
                        $errors[] = "Row " . ($i + 1) . ": Missing required data (Date or Total Cost)";
                        continue;
                    }

                    $itemName = null;
                    if (isset($columnIndexes['item']) && !empty($row[$columnIndexes['item']])) {
                        $itemName = trim((string) $row[$columnIndexes['item']]);
                    }

                    $qty = null;
                    if (isset($columnIndexes['quantity']) && !empty($row[$columnIndexes['quantity']])) {
                        $qty = $this->parseAmount($row[$columnIndexes['quantity']]);
                    }

                    $unitCost = null;
                    if (isset($columnIndexes['unit_cost']) && !empty($row[$columnIndexes['unit_cost']])) {
                        $unitCost = $this->parseAmount($row[$columnIndexes['unit_cost']]);
                    }

                    $reference = null;
                    if (isset($columnIndexes['reference']) && !empty($row[$columnIndexes['reference']])) {
                        $reference = trim((string) $row[$columnIndexes['reference']]);
                    }

                    $transactionId = null;
                    if (isset($columnIndexes['transaction_id']) && !empty($row[$columnIndexes['transaction_id']])) {
                        $transactionId = trim((string) $row[$columnIndexes['transaction_id']]);
                    }

                    $notes = null;
                    if (isset($columnIndexes['description']) && !empty($row[$columnIndexes['description']])) {
                        $notes = trim((string) $row[$columnIndexes['description']]);
                    }

                    $groups[$paymentDate] ??= [
                        'date' => $paymentDate,
                        'total' => 0.0,
                        'lines' => [],
                        'references' => [],
                        'transaction_ids' => [],
                        'notes' => [],
                    ];

                    $groups[$paymentDate]['total'] += (float) $amount;
                    if ($reference) $groups[$paymentDate]['references'][] = $reference;
                    if ($transactionId) $groups[$paymentDate]['transaction_ids'][] = $transactionId;
                    if ($notes) $groups[$paymentDate]['notes'][] = $notes;

                    $groups[$paymentDate]['lines'][] = [
                        'item' => $itemName ?: 'Item',
                        'qty' => $qty,
                        'unit_cost' => $unitCost,
                        'amount' => (float) $amount,
                    ];
                }

                foreach ($groups as $date => $group) {
                    $inventoryPortion = 0.0;
                    $directExpensePortion = 0.0;
                    $inventoryLines = 0;
                    $directExpenseLines = 0;

                    $lineSummary = collect($group['lines'])
                        ->map(function ($line) {
                            $parts = [$line['item']];
                            if ($line['qty'] !== null) $parts[] = 'Qty: ' . number_format((float) $line['qty'], 2);
                            if ($line['unit_cost'] !== null) $parts[] = 'Unit Cost: ' . number_format((float) $line['unit_cost'], 2);
                            $parts[] = 'Total: ' . number_format((float) $line['amount'], 2);
                            return implode(' | ', $parts);
                        })
                        ->implode("\n");

                    $paymentData = [
                        'farm_id' => $farmId,
                        'payment_date' => $date,
                        'amount' => round((float) $group['total'], 2),
                        'currency' => $defaultCurrency,
                        'payment_method' => $defaultPaymentMethod,
                        'status' => $defaultStatus,
                        'recorded_by' => $request->user()->id,
                        'reference_number' => !empty($group['references']) ? implode(', ', array_values(array_unique($group['references']))) : null,
                        'transaction_id' => !empty($group['transaction_ids']) ? implode(', ', array_values(array_unique($group['transaction_ids']))) : null,
                        'notes' => trim($lineSummary . (empty($group['notes']) ? '' : "\n\n" . implode("\n", array_values(array_unique($group['notes']))))),
                    ];

                    $payment = Payment::create($paymentData);

                    foreach ($group['lines'] as $line) {
                        if (empty($line['item'])) {
                            continue;
                        }

                        $inferredCategory = $this->inferInventoryCategory($line['item']);
                        $inventoryUnit = $this->inferInventoryUnit($line['item']);
                        $postingType = $this->inferImportPostingType($line['item'], $inferredCategory);
                        $lineAmount = (float) ($line['amount'] ?? 0);

                        if ($postingType === 'direct_expense') {
                            $directExpensePortion += $lineAmount;
                            $directExpenseLines++;
                            continue;
                        }

                        $inventoryPortion += $lineAmount;
                        $inventoryLines++;

                        if ($line['qty'] === null) {
                            continue;
                        }

                        $inventory = InventoryItem::firstOrCreate(
                            [
                                'farm_id' => $farmId,
                                'name' => $line['item'],
                            ],
                            [
                                'category' => $inferredCategory,
                                'unit' => $inventoryUnit,
                                'quantity' => 0,
                                'currency' => $defaultCurrency,
                                'unit_cost' => $line['unit_cost'],
                                'is_sellable' => false,
                                'notes' => 'Auto-created from Total Costs import.',
                            ]
                        );

                        $inventory->update([
                            'category' => $inventory->category ?: $inferredCategory,
                            'unit' => $inventory->unit ?: $inventoryUnit,
                            'currency' => $inventory->currency ?: $defaultCurrency,
                            'unit_cost' => $line['unit_cost'] ?? $inventory->unit_cost,
                        ]);

                        $inventory->increment('quantity', (float) $line['qty']);
                    }

                    if ($inventoryPortion > 0) {
                        $this->financialService->createTransaction([
                            'financial_account_id' => null,
                            'transaction_date' => $date,
                            'type' => 'expense',
                            'category' => 'expense_import_inventory',
                            'description' => 'Imported inventory costs (' . $date . ')',
                            'amount' => round($inventoryPortion, 2),
                            'currency' => $defaultCurrency,
                            'payment_method' => $defaultPaymentMethod,
                            'reference_number' => $paymentData['reference_number'],
                            'notes' => $paymentData['notes'],
                        ], (int) $farmId);
                    }

                    if ($directExpensePortion > 0) {
                        $this->financialService->createTransaction([
                            'financial_account_id' => null,
                            'transaction_date' => $date,
                            'type' => 'expense',
                            'category' => 'expense_import_direct',
                            'description' => 'Imported direct operating costs (' . $date . ')',
                            'amount' => round($directExpensePortion, 2),
                            'currency' => $defaultCurrency,
                            'payment_method' => $defaultPaymentMethod,
                            'reference_number' => $paymentData['reference_number'],
                            'notes' => $paymentData['notes'],
                        ], (int) $farmId);
                    }

                    $imported++;
                    $summaryTotals['payments_created']++;
                    $summaryTotals['rows_processed'] += count($group['lines']);
                    $summaryTotals['total_amount'] += (float) $group['total'];
                    $summaryTotals['inventory_amount'] += $inventoryPortion;
                    $summaryTotals['direct_expense_amount'] += $directExpensePortion;
                    $summaryTotals['inventory_lines'] += $inventoryLines;
                    $summaryTotals['direct_expense_lines'] += $directExpenseLines;
                    $summaryByDay[] = [
                        'date' => $date,
                        'total' => round((float) $group['total'], 2),
                        'inventory_amount' => round($inventoryPortion, 2),
                        'direct_expense_amount' => round($directExpensePortion, 2),
                        'line_count' => count($group['lines']),
                        'inventory_lines' => $inventoryLines,
                        'direct_expense_lines' => $directExpenseLines,
                    ];
                }

                DB::commit();
                $summaryTotals['rows_skipped'] = count($errors);
                $summaryTotals['total_amount'] = round((float) $summaryTotals['total_amount'], 2);
                $summaryTotals['inventory_amount'] = round((float) $summaryTotals['inventory_amount'], 2);
                $summaryTotals['direct_expense_amount'] = round((float) $summaryTotals['direct_expense_amount'], 2);
                $summary = [
                    'totals' => $summaryTotals,
                    'by_day' => $summaryByDay,
                ];

                return redirect()->route('payments.import')
                    ->with('success', "Successfully imported {$imported} payment(s)." . (!empty($errors) ? ' Some rows had errors: ' . implode(', ', array_slice($errors, 0, 10)) : ''))
                    ->with('import_summary', $summary);

            } catch (\Exception $e) {
                DB::rollBack();
                Log::error('Payment import error: ' . $e->getMessage());
                return back()->withErrors(['file' => 'Error importing payments: ' . $e->getMessage()]);
            }

        } catch (\Exception $e) {
            Log::error('Excel file read error: ' . $e->getMessage());
            return back()->withErrors(['file' => 'Could not read Excel file: ' . $e->getMessage()]);
        }
    }

    private function parseDate($value): ?string
    {
        if (empty($value)) {
            return null;
        }

        // If it's already a date string in Y-m-d format
        if (is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}/', $value)) {
            return $value;
        }

        // If it's a DateTime object (from Excel)
        if ($value instanceof \DateTime) {
            return $value->format('Y-m-d');
        }

        // If it's a DateTimeInterface (Carbon, etc.)
        if ($value instanceof \DateTimeInterface) {
            return $value->format('Y-m-d');
        }

        // Try to parse as Excel date (numeric value)
        if (is_numeric($value)) {
            try {
                $timestamp = \PhpOffice\PhpSpreadsheet\Shared\Date::excelToTimestamp((float) $value);
                return date('Y-m-d', $timestamp);
            } catch (\Exception $e) {
                // If Excel date conversion fails, try as Unix timestamp
                if ($value > 1000000000) { // Likely a Unix timestamp
                    return date('Y-m-d', (int) $value);
                }
            }
        }

        // Try strtotime for string dates
        if (is_string($value)) {
            $timestamp = strtotime($value);
            if ($timestamp !== false) {
                return date('Y-m-d', $timestamp);
            }
            
            // Try common date formats
            $formats = ['Y-m-d', 'd/m/Y', 'm/d/Y', 'd-m-Y', 'Y/m/d'];
            foreach ($formats as $format) {
                $date = \DateTime::createFromFormat($format, $value);
                if ($date !== false) {
                    return $date->format('Y-m-d');
                }
            }
        }

        return null;
    }

    private function parseAmount($value): ?float
    {
        if (empty($value)) {
            return null;
        }

        // Remove currency symbols and spaces
        $cleaned = preg_replace('/[^\d.,-]/', '', (string) $value);
        // Replace comma with dot if it's a decimal separator
        $cleaned = str_replace(',', '.', $cleaned);
        
        $amount = (float) $cleaned;
        return $amount > 0 ? $amount : null;
    }

    private function inferInventoryCategory(?string $itemName): string
    {
        if (!$itemName) return 'other';
        $name = strtolower($itemName);

        if (str_contains($name, 'mash') || str_contains($name, 'feed') || str_contains($name, 'layers')) {
            return 'feed';
        }
        if (str_contains($name, 'glyphosate') || str_contains($name, 'slyphosate')) {
            return 'pesticide';
        }
        if (str_contains($name, 'tray')) {
            return 'supplies';
        }
        if (str_contains($name, 'sprayer') || str_contains($name, 'padlock') || str_contains($name, 'gumboot')) {
            return 'equipment';
        }

        return 'other';
    }

    private function inferInventoryUnit(string $itemName): string
    {
        $name = strtolower($itemName);

        if (str_contains($name, '50kg') || str_contains($name, 'kg')) {
            return 'kg';
        }
        if (preg_match('/\\b\\d+\\s*l\\b/', $name) || str_contains($name, 'ml') || str_contains($name, ' l')) {
            return 'liters';
        }
        if (str_contains($name, 'tray') || str_contains($name, 'roll') || str_contains($name, 'pair') || str_contains($name, 'bag')) {
            return 'pieces';
        }

        return 'pieces';
    }

    private function inferImportPostingType(string $itemName, string $inferredCategory): string
    {
        $name = strtolower($itemName);

        $directExpenseKeywords = [
            'transport', 'fuel', 'diesel', 'petrol', 'electricity', 'water', 'wage', 'salary',
            'airtime', 'data', 'internet', 'repair', 'maintenance service', 'consult', 'rent',
            'security service', 'levy', 'permit', 'license', 'bank charge', 'fee',
        ];

        foreach ($directExpenseKeywords as $keyword) {
            if (str_contains($name, $keyword)) {
                return 'direct_expense';
            }
        }

        // Default: treat goods/stock-like lines as inventory purchases.
        $inventoryCategories = ['feed', 'fertilizer', 'seed', 'pesticide', 'equipment', 'supplies'];
        if (in_array($inferredCategory, $inventoryCategories, true)) {
            return 'inventory';
        }

        return 'inventory';
    }

    private function applyFilters($query, array $filters)
    {
        if (!empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('reference_number', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('transaction_id', 'like', '%' . $filters['search'] . '%')
                  ->orWhereHas('invoice', function ($iq) use ($filters) {
                      $iq->where('invoice_number', 'like', '%' . $filters['search'] . '%');
                  });
            });
        }

        if (!empty($filters['payment_method'])) {
            $query->where('payment_method', $filters['payment_method']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['from_date'])) {
            $query->where('payment_date', '>=', $filters['from_date']);
        }

        if (!empty($filters['to_date'])) {
            $query->where('payment_date', '<=', $filters['to_date']);
        }

        return $query;
    }
}
