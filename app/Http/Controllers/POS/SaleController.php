<?php

namespace App\Http\Controllers\POS;

use App\Http\Controllers\Controller;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SalePayment;
use App\Models\InventoryItem;
use App\Models\Customer;
use App\Models\Transaction;
use App\Models\FinancialAccount;
use App\Models\Currency;
use App\Models\JournalEntry;
use App\Models\User;
use App\Services\NotificationService;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Symfony\Component\HttpFoundation\StreamedResponse;
use PhpOffice\PhpSpreadsheet\IOFactory;

class SaleController extends Controller
{
    /**
     * Display a listing of sales
     */
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('POS/Sales/Index', [
                'noFarm' => true,
                'sales' => [
                    'data' => [],
                    'links' => [],
                    'from' => 0,
                    'to' => 0,
                    'total' => 0,
                ],
            ]);
        }

        $salesQuery = $this->applySaleFilters(
            Sale::where('farm_id', $farmId),
            $request
        );

        $sales = (clone $salesQuery)
            ->with(['customer', 'cashier', 'items', 'payments'])
            ->withCount('items')
            ->latest('sale_date')
            ->latest('sale_time')
            ->paginate(15)
            ->withQueryString();

        $stats = $this->buildSalesStats(
            $this->applySaleFilters(Sale::where('farm_id', $farmId), $request),
            $farmId
        );

        $filters = $request->only([
            'search',
            'customer_id',
            'cashier_id',
            'status',
            'currency',
            'date_from',
            'date_to',
        ]);

        $customers = Customer::where('farm_id', $farmId)
            ->select('id', 'name')
            ->orderBy('name')
            ->get();

        $cashierIds = Sale::where('farm_id', $farmId)
            ->distinct()
            ->pluck('cashier_id')
            ->filter();

        $cashiers = $cashierIds->isNotEmpty()
            ? User::whereIn('id', $cashierIds)->select('id', 'name')->orderBy('name')->get()
            : collect();

        $statuses = Sale::where('farm_id', $farmId)
            ->select('status')
            ->distinct()
            ->pluck('status')
            ->filter()
            ->values();

        $currencyOptions = Currency::where('is_active', true)
            ->select('code', 'name', 'symbol')
            ->orderBy('is_default', 'desc')
            ->get();

        return Inertia::render('POS/Sales/Index', [
            'sales' => $sales,
            'stats' => $stats,
            'filters' => $filters,
            'customers' => $customers,
            'cashiers' => $cashiers,
            'statuses' => $statuses,
            'currencies' => $currencyOptions,
        ]);
    }

    /**
     * Export sales stats as CSV
     */
    public function exportStats(Request $request)
    {
        $farmId = $request->user()->current_farm_id;

        if (!$farmId) {
            return redirect()->route('sales.index')
                ->withErrors(['farm' => 'Please select a farm first.']);
        }

        $sections = $request->input('sections', ['summary']);
        if (!is_array($sections)) {
            $sections = explode(',', (string) $sections);
        }

        $sections = array_values(array_unique(array_filter($sections)));
        if (empty($sections)) {
            $sections = ['summary'];
        }

        $filters = $request->only([
            'search',
            'customer_id',
            'cashier_id',
            'status',
            'currency',
            'date_from',
            'date_to',
        ]);

        $query = $this->applySaleFilters(Sale::where('farm_id', $farmId), $request);
        $stats = $this->buildSalesStats(clone $query, $farmId);

        $filename = 'sales_stats_' . now()->format('Ymd_His') . '.csv';

        return response()->streamDownload(function () use ($sections, $stats, $filters) {
            $handle = fopen('php://output', 'w');

            fputcsv($handle, ['Sales Statistics Export']);
            fputcsv($handle, ['Generated At', now()->toDateTimeString()]);

            if (!empty($filters)) {
                fputcsv($handle, []);
                fputcsv($handle, ['Applied Filters']);
                foreach ($filters as $key => $value) {
                    if (!empty($value)) {
                        fputcsv($handle, [$key, $value]);
                    }
                }
            }

            foreach ($sections as $section) {
                switch ($section) {
                    case 'summary':
                        fputcsv($handle, []);
                        fputcsv($handle, ['Summary Totals']);
                        fputcsv($handle, ['Total Sales (USD)', $stats['totals']['total_sales_usd']]);
                        fputcsv($handle, ['Total Change (USD)', $stats['totals']['total_change_usd']]);
                        fputcsv($handle, ['Receipt Tokens', $stats['totals']['receipt_tokens']]);
                        fputcsv($handle, ['Total Sales Count', $stats['totals']['total_sales_count']]);
                        break;
                    case 'currencies':
                        fputcsv($handle, []);
                        fputcsv($handle, ['Currency Breakdown']);
                        fputcsv($handle, ['Currency', 'Total Amount', 'Total (USD)', 'Sales Count']);
                        foreach ($stats['currencies'] as $currency) {
                            fputcsv($handle, [
                                $currency['currency'],
                                number_format($currency['total'], 2),
                                number_format($currency['total_usd'], 2),
                                $currency['sales_count'],
                            ]);
                        }
                        break;
                    case 'payments':
                        fputcsv($handle, []);
                        fputcsv($handle, ['Payment Methods']);
                        fputcsv($handle, ['Method', 'Currency', 'Total Amount', 'Total (USD)', 'Transactions']);
                        foreach ($stats['payment_methods'] as $payment) {
                            fputcsv($handle, [
                                strtoupper(str_replace('_', ' ', $payment['payment_method'])),
                                $payment['currency'],
                                number_format($payment['total'], 2),
                                number_format($payment['total_usd'], 2),
                                $payment['transactions'],
                            ]);
                        }
                        break;
                    case 'trend':
                        fputcsv($handle, []);
                        fputcsv($handle, ['Sales Trend (USD)']);
                        fputcsv($handle, ['Date', 'Total (USD)', 'Sales Count']);
                        foreach ($stats['trend'] as $point) {
                            fputcsv($handle, [
                                $point['date'],
                                number_format($point['total_usd'], 2),
                                $point['sales_count'],
                            ]);
                        }
                        break;
                }
            }

            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv']);
    }

    public function import(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;

        if (!$farmId) {
            return redirect()->route('sales.index')
                ->withErrors(['farm' => 'Please select a farm first.']);
        }

        return Inertia::render('POS/Sales/Import');
    }

    public function processImport(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls|max:10240',
            'currency' => 'nullable|string|size:3',
            'payment_method' => 'nullable|in:cash,card,mobile_money,bank_transfer,account',
            'price_level' => 'nullable|in:retail,wholesale,bulk,staff,promotional',
            'default_item_name' => 'nullable|string|max:255',
        ]);

        $farmId = $request->user()->current_farm_id;
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $inventoryCount = InventoryItem::where('farm_id', $farmId)->count();
        if ($inventoryCount === 0) {
            return back()->withErrors([
                'farm' => 'This farm has no inventory items yet. Switch to the farm where you imported Costs/Inventory first, then try again.',
            ]);
        }

        $defaultCurrency = strtoupper((string) $request->input('currency', 'USD'));
        $defaultPaymentMethod = (string) $request->input('payment_method', 'cash');
        $defaultPriceLevel = (string) $request->input('price_level', 'retail');
        $defaultItemName = trim((string) $request->input('default_item_name', 'Egg Crates'));

        $file = $request->file('file');
        $spreadsheet = IOFactory::load($file->getRealPath());
        $worksheet = $spreadsheet->getActiveSheet();
        $rows = $worksheet->toArray();

        if (count($rows) < 2) {
            return back()->withErrors(['file' => 'Excel file must contain at least a header row and one data row.']);
        }

        $headers = array_map('strtolower', array_map('trim', $rows[0]));

        $col = [
            'date' => $this->findColumnIndex($headers, ['date', 'sale_date', 'day']),
            'item' => $this->findColumnIndex($headers, ['item', 'product', 'name', 'description']),
            'quantity' => $this->findColumnIndex($headers, ['quantity', 'qty', 'no of crates', 'number of crates', 'crates']),
            'unit_price' => $this->findColumnIndex($headers, [
                'unit price',
                'unit_price',
                'price',
                // common purchase/cost exports
                'unit cost',
                'unit_cost',
                'cost per unit',
            ]),
            'total' => $this->findColumnIndex($headers, [
                'total',
                'total_amount',
                'amount',
                // common purchase/cost exports
                'total cost',
                'total_cost',
                'total price',
            ]),
            'customer' => $this->findColumnIndex($headers, ['customer', 'customer_name']),
            'payment_method' => $this->findColumnIndex($headers, ['payment_method', 'payment method', 'method']),
            'currency' => $this->findColumnIndex($headers, ['currency']),
            'notes' => $this->findColumnIndex($headers, ['notes', 'remark', 'remarks']),
        ];

        if ($col['date'] === null || $col['quantity'] === null) {
            return back()->withErrors(['file' => 'Excel must contain Date and Quantity (or No of Crates) columns.']);
        }
        $quantityHeader = (string) ($headers[$col['quantity']] ?? '');
        $usesCrateQuantity = str_contains($quantityHeader, 'crate');

        $entries = [];
        $skippedRows = [];
        $warnings = [];

        for ($i = 1; $i < count($rows); $i++) {
            $row = $rows[$i];
            if (empty(array_filter($row))) {
                continue;
            }

            $date = $this->parseExcelDate($row[$col['date']] ?? null);
            $quantityRaw = (string) ($row[$col['quantity']] ?? '');
            $itemName = $col['item'] !== null ? trim((string) ($row[$col['item']] ?? '')) : '';
            if ($itemName === '') {
                $itemName = $defaultItemName !== '' ? $defaultItemName : 'Egg Crates';
            }
            $qty = $this->parseNumber($quantityRaw);

            if (!$date || !$qty || $qty <= 0) {
                $skippedRows[] = "Row " . ($i + 1) . ": missing/invalid Date or Quantity";
                continue;
            }

            $unitPrice = $col['unit_price'] !== null ? $this->parseNumber($row[$col['unit_price']] ?? null) : null;
            $lineTotal = $col['total'] !== null ? $this->parseNumber($row[$col['total']] ?? null) : null;
            if ($unitPrice === null && $lineTotal !== null && $qty > 0) {
                $unitPrice = $lineTotal / $qty;
            }

            if ($unitPrice === null) {
                $skippedRows[] = "Row " . ($i + 1) . ": missing Unit Price (or Total)";
                continue;
            }

            $currency = $col['currency'] !== null ? strtoupper(trim((string) ($row[$col['currency']] ?? ''))) : '';
            $currency = $currency !== '' ? $currency : $defaultCurrency;

            $paymentMethod = $col['payment_method'] !== null ? strtolower(trim((string) ($row[$col['payment_method']] ?? ''))) : '';
            $paymentMethod = $paymentMethod !== '' ? $paymentMethod : $defaultPaymentMethod; // default cash

            $customerName = $col['customer'] !== null ? trim((string) ($row[$col['customer']] ?? '')) : '';
            $customerName = $customerName !== '' ? $customerName : 'Walk-in';

            $note = $col['notes'] !== null ? trim((string) ($row[$col['notes']] ?? '')) : null;
            // e.g. "4 (Tuckshop)" in crate column -> carry bracket text into notes
            if ((!$note || trim($note) === '') && preg_match('/\(([^)]+)\)/', $quantityRaw, $matches)) {
                $note = trim((string) ($matches[1] ?? ''));
            }

            $inventory = InventoryItem::where('farm_id', $farmId)->where('name', $itemName)->first();

            if (!$inventory) {
                $inventory = $this->findInventoryItemForImport($farmId, $itemName);
            }

            if (!$inventory) {
                $inventory = InventoryItem::create([
                    'farm_id' => $farmId,
                    'name' => $itemName,
                    'category' => 'other',
                    'unit' => $usesCrateQuantity ? 'crates' : 'pieces',
                    // Add starting stock equal to what is sold so the sale can decrement to 0
                    'quantity' => $qty,
                    'currency' => $currency,
                    'is_sellable' => true,
                    'retail_price' => $unitPrice,
                    'wholesale_price' => $unitPrice,
                    'bulk_price' => $unitPrice,
                    'staff_price' => $unitPrice,
                    'promotional_price' => $unitPrice,
                    'notes' => 'Auto-created from sales import',
                ]);
            }

            if (!$inventory->isInStock($qty)) {
                $needed = (float) $qty - (float) $inventory->quantity;
                if ($needed > 0) {
                    $inventory->increment('quantity', $needed);
                    $warnings[] = "Row " . ($i + 1) . ": Auto-added stock for {$itemName} (+{$needed}) to allow import sale.";
                }
            }

            $entries[] = [
                'date' => $date,
                'currency' => $currency,
                'payment_method' => $paymentMethod,
                'customer_name' => $customerName,
                'note' => $note,
                'inventory_item_id' => $inventory->id,
                'item_name' => $inventory->name,
                'quantity' => $qty,
                'unit_price' => $unitPrice,
                'price_level' => $defaultPriceLevel,
            ];
        }

        $created = 0;

        DB::beginTransaction();
        try {
            foreach ($entries as $entry) {
                $subtotal = ((float) $entry['unit_price']) * ((float) $entry['quantity']);

                $saleNumber = $this->generateUniqueSaleNumber((int) $farmId);

                $customerId = null; // Walk-in default
                if ($entry['customer_name'] !== 'Walk-in') {
                    $customer = Customer::firstOrCreate(
                        ['farm_id' => $farmId, 'name' => $entry['customer_name']],
                        ['email' => null, 'phone' => null, 'address' => null]
                    );
                    $customerId = $customer->id;
                }

                $sale = Sale::create([
                    'farm_id' => $farmId,
                    'sale_number' => $saleNumber,
                    'customer_id' => $customerId,
                    'cashier_id' => $request->user()->id,
                    'sale_date' => Carbon::parse($entry['date'])->toDateString(),
                    'sale_time' => Carbon::now()->format('H:i:s'),
                    'subtotal' => $subtotal,
                    'tax_amount' => 0,
                    'discount_amount' => 0,
                    'total_amount' => $subtotal,
                    'currency' => $entry['currency'],
                    'status' => 'completed',
                    'notes' => $entry['note'] ?: null,
                ]);

                $inventoryItem = InventoryItem::find($entry['inventory_item_id']);
                if (!$inventoryItem) {
                    throw new \RuntimeException("Inventory item missing during import: {$entry['item_name']}");
                }

                if (!$inventoryItem->isInStock($entry['quantity'])) {
                    $needed = (float) $entry['quantity'] - (float) $inventoryItem->quantity;
                    if ($needed > 0) {
                        $inventoryItem->increment('quantity', $needed);
                        $warnings[] = "Auto-added stock for {$entry['item_name']} (+{$needed}) to allow import sale.";
                    }
                }

                SaleItem::create([
                    'sale_id' => $sale->id,
                    'inventory_item_id' => $entry['inventory_item_id'],
                    'item_name' => $inventoryItem->name,
                    'sku' => $inventoryItem->sku,
                    'barcode' => $inventoryItem->barcode,
                    'quantity' => $entry['quantity'],
                    'unit' => $inventoryItem->unit,
                    'price_level' => $entry['price_level'],
                    'unit_price' => $entry['unit_price'],
                    'discount_amount' => 0,
                    'tax_amount' => 0,
                    'total_price' => ((float) $entry['unit_price']) * ((float) $entry['quantity']),
                ]);

                $inventoryItem->decrement('quantity', $entry['quantity']);

                SalePayment::create([
                    'sale_id' => $sale->id,
                    'payment_method' => $entry['payment_method'],
                    'mobile_money_provider' => null,
                    'amount' => $sale->total_amount,
                    'change_amount' => 0,
                    'currency' => $sale->currency,
                    'transaction_reference' => null,
                    'notes' => 'Imported sale payment',
                ]);

                $this->createAccountingTransactions($sale, (int) $farmId);
                $sale->fiscal_receipt_number = $this->generateFiscalReceiptNumber($sale);
                $sale->save();

                event(new DataUpdated($farmId, 'sale', ['id' => $sale->id]));
                $created++;
            }

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            return back()->withErrors(['file' => 'Sales import failed: ' . $e->getMessage()]);
        }

        $message = "Imported {$created} sale(s).";
        if (!empty($skippedRows)) {
            $message .= ' Skipped rows: ' . implode('; ', array_slice($skippedRows, 0, 10));
        }
        if (!empty($warnings)) {
            $message .= ' Auto-stock adjustments: ' . implode('; ', array_slice($warnings, 0, 10));
        }

        return redirect()->route('sales.index')->with('success', $message);
    }

    private function findInventoryItemForImport(int $farmId, string $rawName): ?InventoryItem
    {
        $rawName = trim($rawName);
        if ($rawName === '') return null;

        $base = $this->normalizeImportItemName($rawName);
        $baseNoParen = $this->normalizeImportItemName(preg_replace('/\\([^)]*\\)/', '', $rawName) ?? $rawName);

        // Quick attempts: case-insensitive exact, then "base" exact (without brackets/units)
        $ciExact = InventoryItem::where('farm_id', $farmId)
            ->whereRaw('LOWER(name) = ?', [mb_strtolower($rawName)])
            ->first();
        if ($ciExact) return $ciExact;

        if ($baseNoParen !== '') {
            $ciBase = InventoryItem::where('farm_id', $farmId)
                ->whereRaw('LOWER(name) = ?', [mb_strtolower($baseNoParen)])
                ->first();
            if ($ciBase) return $ciBase;
        }

        // Fuzzy match against candidates
        $candidates = InventoryItem::where('farm_id', $farmId)
            ->select('id', 'name', 'quantity')
            ->get();

        $best = null;
        $bestScore = 0.0;

        foreach ($candidates as $candidate) {
            $candNorm = $this->normalizeImportItemName((string) $candidate->name);
            if ($candNorm === '' || $base === '') continue;

            // quick containment boosts (handles "Egg trays" vs "Egg trays (30)")
            $contains = (str_contains($candNorm, $base) || str_contains($base, $candNorm)) ? 0.15 : 0.0;

            similar_text($base, $candNorm, $pct);
            $score = ($pct / 100.0) + $contains;

            if ($score > $bestScore) {
                $bestScore = $score;
                $best = $candidate;
            }
        }

        // Require strong similarity to avoid wrong matches
        if ($best && $bestScore >= 0.82) {
            return InventoryItem::find($best->id);
        }

        return null;
    }

    private function normalizeImportItemName(string $name): string
    {
        $name = mb_strtolower(trim($name));
        $name = str_replace(['%', '*'], [' ', ' '], $name);
        $name = preg_replace('/\\s+/', ' ', $name) ?? $name;

        // strip common unit patterns
        $name = preg_replace('/\\b(kg|g|grams|gram|ml|l|litre|liters|bag|bags|size)\\b/', '', $name) ?? $name;
        $name = preg_replace('/[^a-z0-9\\s]/', '', $name) ?? $name;
        $name = preg_replace('/\\s+/', ' ', $name) ?? $name;

        return trim($name);
    }

    private function findColumnIndex(array $headers, array $names): ?int
    {
        foreach ($names as $name) {
            $idx = array_search(strtolower($name), $headers, true);
            if ($idx !== false) return (int) $idx;
        }
        return null;
    }

    private function parseExcelDate(mixed $value): ?string
    {
        if (empty($value)) return null;

        if (is_string($value)) {
            $raw = trim($value);

            // Prefer explicit formats first (common in Zimbabwe registers / Excel exports)
            foreach (['d/m/Y', 'd/m/y', 'd-m-Y', 'd-m-y', 'Y-m-d'] as $fmt) {
                $dt = \DateTime::createFromFormat($fmt, $raw);
                if ($dt instanceof \DateTimeInterface) {
                    $errors = \DateTime::getLastErrors();
                    if (($errors['warning_count'] ?? 0) === 0 && ($errors['error_count'] ?? 0) === 0) {
                        return $dt->format('Y-m-d');
                    }
                }
            }

            $ts = strtotime($raw);
            return $ts !== false ? date('Y-m-d', $ts) : null;
        }

        if ($value instanceof \DateTimeInterface) {
            return $value->format('Y-m-d');
        }

        if (is_numeric($value)) {
            try {
                $ts = \PhpOffice\PhpSpreadsheet\Shared\Date::excelToTimestamp((float) $value);
                return date('Y-m-d', $ts);
            } catch (\Throwable) {
                return null;
            }
        }

        return null;
    }

    private function parseNumber(mixed $value): ?float
    {
        if ($value === null || $value === '') return null;
        $clean = preg_replace('/[^\d.,-]/', '', (string) $value);
        $clean = str_replace(',', '.', $clean);
        return is_numeric($clean) ? (float) $clean : null;
    }

    /**
     * Process a new sale
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'items' => 'required|array|min:1',
            'items.*.inventory_item_id' => 'required|exists:inventory_items,id',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.price_level' => 'required|in:retail,wholesale,bulk,staff,promotional',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.discount_amount' => 'nullable|numeric|min:0',
            'items.*.tax_amount' => 'nullable|numeric|min:0',
            'subtotal' => 'required|numeric|min:0',
            'tax_amount' => 'nullable|numeric|min:0',
            'discount_amount' => 'nullable|numeric|min:0',
            'total_amount' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3|exists:currencies,code',
            'payments' => 'required|array|min:1',
            'payments.*.payment_method' => 'required|in:cash,card,mobile_money,bank_transfer,account',
            'payments.*.amount' => 'required|numeric|min:0',
            'payments.*.change_amount' => 'nullable|numeric|min:0',
            'payments.*.mobile_money_provider' => 'nullable|string',
            'payments.*.transaction_reference' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        // Validate stock availability
        foreach ($validated['items'] as $item) {
            $inventoryItem = InventoryItem::find($item['inventory_item_id']);
            if (!$inventoryItem || !$inventoryItem->isInStock($item['quantity'])) {
                return back()->withErrors([
                    'items' => "Insufficient stock for {$inventoryItem->name}. Available: {$inventoryItem->quantity}"
                ]);
            }
        }

        // Validate customer credit limit if account payment
        $hasAccountPayment = collect($validated['payments'])->contains('payment_method', 'account');
        if ($hasAccountPayment && $validated['customer_id']) {
            $customer = Customer::find($validated['customer_id']);
            // Add credit limit check here if customer has credit_limit field
            // For now, we'll proceed
        }

        // Validate payment total equals sale total
        $paymentTotal = collect($validated['payments'])->sum('amount');
        if (abs($paymentTotal - $validated['total_amount']) > 0.01) {
            return back()->withErrors([
                'payments' => 'Payment total must equal sale total.'
            ]);
        }

        return DB::transaction(function () use ($validated, $farmId, $request) {
            $saleNumber = $this->generateUniqueSaleNumber($farmId);

            // Create sale
            // NOTE: sale_date and sale_time use server-side timestamps (Carbon::today() and Carbon::now())
            // This ensures dates cannot be manipulated by client machine time changes.
            // The ValidateTimeOffset middleware automatically protects this route by validating
            // client time on every request and logging out users if time manipulation is detected.
            $sale = Sale::create([
                'farm_id' => $farmId,
                'sale_number' => $saleNumber,
                'customer_id' => $validated['customer_id'] ?? null,
                'cashier_id' => $request->user()->id,
                'sale_date' => Carbon::today(), // Server date in Africa/Harare timezone (GMT+2)
                'sale_time' => Carbon::now(), // Server time in Africa/Harare timezone (GMT+2)
                'subtotal' => $validated['subtotal'],
                'tax_amount' => $validated['tax_amount'] ?? 0,
                'discount_amount' => $validated['discount_amount'] ?? 0,
                'total_amount' => $validated['total_amount'],
                'currency' => $validated['currency'],
                'status' => 'completed',
                'notes' => $validated['notes'] ?? null,
            ]);

            // Create sale items and update inventory
            foreach ($validated['items'] as $itemData) {
                $inventoryItem = InventoryItem::find($itemData['inventory_item_id']);
                
                // Create sale item
                SaleItem::create([
                    'sale_id' => $sale->id,
                    'inventory_item_id' => $itemData['inventory_item_id'],
                    'item_name' => $inventoryItem->name,
                    'sku' => $inventoryItem->sku,
                    'barcode' => $inventoryItem->barcode,
                    'quantity' => $itemData['quantity'],
                    'unit' => $inventoryItem->unit,
                    'price_level' => $itemData['price_level'],
                    'unit_price' => $itemData['unit_price'],
                    'discount_amount' => $itemData['discount_amount'] ?? 0,
                    'tax_amount' => $itemData['tax_amount'] ?? 0,
                    'total_price' => ($itemData['unit_price'] * $itemData['quantity']) - ($itemData['discount_amount'] ?? 0) + ($itemData['tax_amount'] ?? 0),
                ]);

                // Decrement inventory
                $inventoryItem->decrement('quantity', $itemData['quantity']);
            }

            // Create sale payments
            foreach ($validated['payments'] as $paymentData) {
                SalePayment::create([
                    'sale_id' => $sale->id,
                    'payment_method' => $paymentData['payment_method'],
                    'mobile_money_provider' => $paymentData['mobile_money_provider'] ?? null,
                    'amount' => $paymentData['amount'],
                    'change_amount' => $paymentData['change_amount'] ?? 0,
                    'currency' => $validated['currency'],
                    'transaction_reference' => $paymentData['transaction_reference'] ?? null,
                    'notes' => $paymentData['notes'] ?? null,
                ]);
            }

            // Create accounting transactions
            $this->createAccountingTransactions($sale, $farmId);

            // Generate fiscal receipt number (skeleton for integration)
            $sale->fiscal_receipt_number = $this->generateFiscalReceiptNumber($sale);
            $sale->save();

            // Check for large sale and send notification (threshold: 1000)
            $largeSaleThreshold = 1000;
            if ($sale->total_amount >= $largeSaleThreshold) {
                $notificationService = app(\App\Services\NotificationService::class);
                $notificationService->notifyLargeSale(
                    $farmId,
                    $sale->sale_number,
                    $sale->total_amount,
                    $sale->currency,
                    $request->user()->id,
                    $largeSaleThreshold
                );
            }

            event(new DataUpdated($farmId, 'sale', ['id' => $sale->id]));

            return response()->json([
                'success' => true,
                'sale' => $sale->load(['items', 'payments', 'customer', 'cashier']),
            ]);
        });
    }

    private function generateUniqueSaleNumber(int $farmId): string
    {
        $farm = \App\Models\Farm::find($farmId);
        $branchCode = $farm && $farm->name
            ? strtoupper(Str::slug(substr(preg_replace('/[^A-Za-z]/', '', $farm->name), 0, 3)))
            : 'FAR';

        $branchCode = str_pad(substr($branchCode, 0, 3), 3, 'X');
        $datePrefix = Carbon::now()->format('Ymd');

        $sequence = Sale::withTrashed()
            ->where('farm_id', $farmId)
            ->whereDate('sale_date', Carbon::today())
            ->count() + 1;

        do {
            $sequenceStr = str_pad($sequence, 3, '0', STR_PAD_LEFT);
            $saleNumber = "SALE-{$datePrefix}-{$branchCode}{$sequenceStr}";
            $sequence++;
        } while (Sale::withTrashed()->where('sale_number', $saleNumber)->exists());

        return $saleNumber;
    }

    /**
     * Create accounting transactions for a sale
     */
    private function createAccountingTransactions(Sale $sale, int $farmId)
    {
        $sale->loadMissing('items.inventoryItem');

        $revenueAccount = $this->getOrCreateSystemAccount($farmId, 'Sales Revenue', $sale->currency);
        $cogsAccount = $this->getOrCreateSystemAccount($farmId, 'Cost of Goods Sold', $sale->currency);
        $inventoryAccount = $this->getOrCreateSystemAccount($farmId, 'Inventory', $sale->currency);
        $cashAccount = $this->getOrCreateSystemAccount($farmId, 'Cash Drawer', $sale->currency, 'cash');

        // Record cash/incoming payment (Debit)
        Transaction::create([
            'farm_id' => $farmId,
            'financial_account_id' => $cashAccount->id,
            'type' => 'transfer',
            'amount' => $sale->total_amount,
            'currency' => $sale->currency,
            'description' => "Sale receipt #{$sale->sale_number}",
            'transaction_date' => $sale->sale_date,
            'reference_number' => $sale->sale_number,
            'created_by' => $sale->cashier_id,
        ]);
        $cashAccount->increment('current_balance', $sale->total_amount);
        $revenueAccount->increment('current_balance', $sale->total_amount);

        // Recognize sales revenue (Credit)
        Transaction::create([
            'farm_id' => $farmId,
            'financial_account_id' => $revenueAccount->id,
            'type' => 'income',
            'amount' => $sale->total_amount,
            'currency' => $sale->currency,
            'description' => "Sales revenue #{$sale->sale_number}",
            'transaction_date' => $sale->sale_date,
            'reference_number' => $sale->sale_number,
            'created_by' => $sale->cashier_id,
        ]);

        // Calculate total COGS
        $totalCogs = 0;
        foreach ($sale->items as $item) {
            $inventoryItem = $item->inventoryItem;
            if ($inventoryItem->unit_cost) {
                $totalCogs += $inventoryItem->unit_cost * $item->quantity;
            }
        }

        if ($totalCogs > 0) {
            // Create COGS transaction (Debit)
            Transaction::create([
                'farm_id' => $farmId,
                'financial_account_id' => $cogsAccount->id,
                'type' => 'expense',
                'amount' => $totalCogs,
                'currency' => $sale->currency,
                'description' => "COGS for Sale #{$sale->sale_number}",
                'transaction_date' => $sale->sale_date,
                'reference_number' => $sale->sale_number,
                'created_by' => $sale->cashier_id,
            ]);
            $cogsAccount->increment('current_balance', $totalCogs);

            // Create inventory adjustment (Credit - decrease inventory asset)
            Transaction::create([
                'farm_id' => $farmId,
                'financial_account_id' => $inventoryAccount->id,
                'type' => 'transfer', // decrease asset (balance sheet)
                'amount' => $totalCogs,
                'currency' => $sale->currency,
                'description' => "Inventory sold - Sale #{$sale->sale_number}",
                'transaction_date' => $sale->sale_date,
                'reference_number' => $sale->sale_number,
                'created_by' => $sale->cashier_id,
            ]);
            $inventoryAccount->decrement('current_balance', $totalCogs);
        }

        $this->createJournalEntryForSale(
            sale: $sale,
            farmId: $farmId,
            cashAccountId: $cashAccount->id,
            revenueAccountId: $revenueAccount->id,
            cogsAccountId: $cogsAccount->id,
            inventoryAccountId: $inventoryAccount->id,
            totalCogs: $totalCogs,
        );
    }

    private function createJournalEntryForSale(
        Sale $sale,
        int $farmId,
        int $cashAccountId,
        int $revenueAccountId,
        int $cogsAccountId,
        int $inventoryAccountId,
        float $totalCogs
    ): void {
        $currencyCode = strtoupper((string) $sale->currency);
        $rateToUsd = (float) Currency::where('code', $currencyCode)->value('rate_to_usd');
        if ($rateToUsd <= 0) {
            $rateToUsd = 1.0;
        }

        $journalEntry = JournalEntry::create([
            'farm_id' => $farmId,
            'entry_date' => $sale->sale_date,
            'reference_number' => $sale->sale_number,
            'description' => "POS Sale {$sale->sale_number}",
            'status' => 'posted',
            'recorded_by' => $sale->cashier_id,
            'posted_at' => now(),
        ]);

        $lines = [
            // Debit cash/bank for receipt
            [
                'financial_account_id' => $cashAccountId,
                'line_description' => "Sale receipt {$sale->sale_number}",
                'debit_amount' => $sale->total_amount,
                'credit_amount' => 0,
                'currency' => $currencyCode,
                'rate_to_usd' => $rateToUsd,
                'debit_usd' => round(((float) $sale->total_amount) / $rateToUsd, 2),
                'credit_usd' => 0,
                'line_order' => 1,
            ],
            // Credit revenue
            [
                'financial_account_id' => $revenueAccountId,
                'line_description' => "Sales revenue {$sale->sale_number}",
                'debit_amount' => 0,
                'credit_amount' => $sale->total_amount,
                'currency' => $currencyCode,
                'rate_to_usd' => $rateToUsd,
                'debit_usd' => 0,
                'credit_usd' => round(((float) $sale->total_amount) / $rateToUsd, 2),
                'line_order' => 2,
            ],
        ];

        if ($totalCogs > 0) {
            $lines[] = [
                'financial_account_id' => $cogsAccountId,
                'line_description' => "COGS {$sale->sale_number}",
                'debit_amount' => $totalCogs,
                'credit_amount' => 0,
                'currency' => $currencyCode,
                'rate_to_usd' => $rateToUsd,
                'debit_usd' => round($totalCogs / $rateToUsd, 2),
                'credit_usd' => 0,
                'line_order' => 3,
            ];

            $lines[] = [
                'financial_account_id' => $inventoryAccountId,
                'line_description' => "Inventory reduction {$sale->sale_number}",
                'debit_amount' => 0,
                'credit_amount' => $totalCogs,
                'currency' => $currencyCode,
                'rate_to_usd' => $rateToUsd,
                'debit_usd' => 0,
                'credit_usd' => round($totalCogs / $rateToUsd, 2),
                'line_order' => 4,
            ];
        }

        foreach ($lines as $line) {
            $journalEntry->lines()->create($line);
        }
    }

    private function getOrCreateSystemAccount(int $farmId, string $name, string $currency, string $accountType = 'other'): FinancialAccount
    {
        $allowedTypes = ['bank', 'cash', 'credit', 'investment', 'other'];
        if (!in_array($accountType, $allowedTypes, true)) {
            $accountType = 'other';
        }

        return FinancialAccount::firstOrCreate(
            ['farm_id' => $farmId, 'account_name' => $name],
            [
                'account_type' => $accountType,
                'currency' => $currency,
                'opening_balance' => 0,
                'current_balance' => 0,
                'is_active' => true,
            ]
        );
    }

    /**
     * Generate fiscal receipt number (skeleton for fiscal printer integration)
     */
    private function generateFiscalReceiptNumber(Sale $sale): string
    {
        // This is a skeleton - integrate with actual fiscal printer API
        // For now, generate a placeholder
        return 'FISCAL-' . strtoupper(Str::random(10));
    }

    /**
     * Show a specific sale
     */
    public function show(Sale $sale): Response
    {
        $sale->load(['customer', 'cashier', 'items.inventoryItem', 'payments', 'farm']);

        return Inertia::render('POS/Sales/Show', [
            'sale' => $sale,
        ]);
    }

    /**
     * Reprint receipt
     */
    public function reprintReceipt(Sale $sale)
    {
        $sale->load(['customer', 'cashier', 'items.inventoryItem', 'payments', 'farm']);

        return Inertia::render('POS/Receipt', [
            'sale' => $sale,
        ]);
    }

    private function applySaleFilters(Builder $query, Request $request): Builder
    {
        return $query
            ->when($request->input('search'), function (Builder $q, $value) {
                $q->where('sale_number', 'like', '%' . $value . '%');
            })
            ->when($request->input('customer_id'), function (Builder $q, $value) {
                $q->where('customer_id', $value);
            })
            ->when($request->input('cashier_id'), function (Builder $q, $value) {
                $q->where('cashier_id', $value);
            })
            ->when($request->input('status'), function (Builder $q, $value) {
                $q->where('status', $value);
            })
            ->when($request->input('currency'), function (Builder $q, $value) {
                $q->where('currency', $value);
            })
            ->when($request->input('date_from'), function (Builder $q, $value) {
                $q->whereDate('sale_date', '>=', $value);
            })
            ->when($request->input('date_to'), function (Builder $q, $value) {
                $q->whereDate('sale_date', '<=', $value);
            });
    }

    private function buildSalesStats(Builder $query, int $farmId): array
    {
        $currencyRates = Currency::where('is_active', true)->get()->keyBy('code');

        $currencyTotals = (clone $query)
            ->select('currency', DB::raw('COUNT(*) as sales_count'), DB::raw('SUM(total_amount) as total'))
            ->groupBy('currency')
            ->get();

        $currencyStats = $currencyTotals->map(function ($row) use ($currencyRates) {
            $totalUsd = $this->convertToUsd($row->total, $row->currency, $currencyRates);

            return [
                'currency' => $row->currency,
                'total' => (float) $row->total,
                'total_usd' => $totalUsd,
                'sales_count' => (int) $row->sales_count,
            ];
        })->values();

        $totalSalesUsd = round($currencyStats->sum('total_usd'), 2);
        $totalSalesCount = (int) $currencyTotals->sum('sales_count');

        $saleIds = (clone $query)->pluck('id');

        $paymentStats = collect();
        $totalChangeUsd = 0;

        if ($saleIds->isNotEmpty()) {
            $paymentTotals = SalePayment::select(
                'payment_method',
                'currency',
                DB::raw('SUM(amount) as total'),
                DB::raw('COUNT(*) as transactions')
            )
                ->whereIn('sale_id', $saleIds)
                ->groupBy('payment_method', 'currency')
                ->get();

            $paymentStats = $paymentTotals->map(function ($row) use ($currencyRates) {
                return [
                    'payment_method' => $row->payment_method,
                    'currency' => $row->currency,
                    'total' => (float) $row->total,
                    'transactions' => (int) $row->transactions,
                    'total_usd' => $this->convertToUsd($row->total, $row->currency, $currencyRates),
                ];
            })->values();

            $changeTotals = SalePayment::select('currency', DB::raw('SUM(change_amount) as total'))
                ->whereIn('sale_id', $saleIds)
                ->groupBy('currency')
                ->get();

            $totalChangeUsd = $changeTotals->sum(function ($row) use ($currencyRates) {
                return $this->convertToUsd($row->total, $row->currency, $currencyRates);
            });
        }

        $trendRaw = (clone $query)
            ->select(
                DB::raw('DATE(sale_date) as sale_day'),
                'currency',
                DB::raw('SUM(total_amount) as total'),
                DB::raw('COUNT(*) as sales_count')
            )
            ->groupBy('sale_day', 'currency')
            ->orderBy('sale_day')
            ->get();

        $trend = [];

        foreach ($trendRaw as $row) {
            $day = $row->sale_day;

            if (!isset($trend[$day])) {
                $trend[$day] = [
                    'date' => $day,
                    'total_usd' => 0,
                    'sales_count' => 0,
                ];
            }

            $trend[$day]['total_usd'] += $this->convertToUsd($row->total, $row->currency, $currencyRates);
            $trend[$day]['sales_count'] += (int) $row->sales_count;
        }

        $receiptTokens = (clone $query)
            ->whereNotNull('fiscal_receipt_number')
            ->count();

        return [
            'totals' => [
                'total_sales_usd' => $totalSalesUsd,
                'total_change_usd' => round($totalChangeUsd, 2),
                'receipt_tokens' => $receiptTokens,
                'total_sales_count' => $totalSalesCount,
            ],
            'currencies' => $currencyStats,
            'payment_methods' => $paymentStats,
            'trend' => array_values($trend),
        ];
    }

    private function convertToUsd(float $amount, string $currency, $currencyRates): float
    {
        if ($currency === 'USD' || !$currency) {
            return round($amount, 2);
        }

        $rate = $currencyRates[$currency]->rate_to_usd ?? 1;

        if ($rate <= 0) {
            return round($amount, 2);
        }

        return round($amount / $rate, 2);
    }

}
