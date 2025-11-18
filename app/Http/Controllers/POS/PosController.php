<?php

namespace App\Http\Controllers\POS;

use App\Http\Controllers\Controller;
use App\Models\InventoryItem;
use App\Models\Customer;
use App\Models\Sale;
use App\Models\Currency;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    /**
     * Display the main POS interface
     */
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            $currencies = Currency::where('is_active', true)
                ->orderBy('is_default', 'desc')
                ->orderBy('code')
                ->get();

            return Inertia::render('POS/Index', [
                'noFarm' => true,
                'products' => [],
                'categories' => [],
                'customers' => [],
                'recentSales' => [],
                'currencies' => $currencies,
            ]);
        }

        // Get sellable products
        $products = InventoryItem::where('farm_id', $farmId)
            ->where('is_sellable', true)
            ->orderBy('name')
            ->get();

        // Get unique categories
        $categories = InventoryItem::where('farm_id', $farmId)
            ->where('is_sellable', true)
            ->distinct()
            ->pluck('category')
            ->filter()
            ->values();

        // Get active customers
        $customers = Customer::where('farm_id', $farmId)
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        // Get recent sales (last 10)
        $recentSales = Sale::where('farm_id', $farmId)
            ->with(['customer', 'cashier', 'items'])
            ->latest('sale_date')
            ->latest('sale_time')
            ->limit(10)
            ->get();

        // Get active currencies
        $currencies = Currency::where('is_active', true)
            ->orderBy('is_default', 'desc')
            ->orderBy('code')
            ->get();

        return Inertia::render('POS/Index', [
            'products' => $products,
            'categories' => $categories,
            'customers' => $customers,
            'recentSales' => $recentSales,
            'currencies' => $currencies,
        ]);
    }

    /**
     * Search products by name, SKU, or barcode
     */
    public function searchProducts(Request $request)
    {
        $farmId = $request->user()->current_farm_id;
        $query = $request->get('q', '');

        if (!$farmId) {
            return response()->json([]);
        }

        $products = InventoryItem::where('farm_id', $farmId)
            ->where('is_sellable', true)
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('sku', 'like', "%{$query}%")
                  ->orWhere('barcode', 'like', "%{$query}%");
            })
            ->limit(20)
            ->get();

        return response()->json($products);
    }

    /**
     * Get product by barcode
     */
    public function getProductByBarcode(Request $request, string $barcode)
    {
        $farmId = $request->user()->current_farm_id;

        if (!$farmId) {
            return response()->json(['error' => 'No farm selected'], 400);
        }

        $product = InventoryItem::where('farm_id', $farmId)
            ->where('is_sellable', true)
            ->where('barcode', $barcode)
            ->first();

        if (!$product) {
            return response()->json(['error' => 'Product not found'], 404);
        }

        return response()->json($product);
    }
}
