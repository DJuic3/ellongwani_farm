import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { Badge } from '@/Components/ui/badge';
import { Search, ShoppingCart, User, CreditCard, X, Plus, Minus, Trash2, Check, AlertTriangle, Receipt, ScanLine, DollarSign, Package, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

interface InventoryItem {
    id: number;
    name: string;
    sku?: string;
    barcode?: string;
    category: string;
    unit: string;
    quantity: number;
    minimum_stock_level?: number;
    retail_price?: number;
    wholesale_price?: number;
    bulk_price?: number;
    staff_price?: number;
    promotional_price?: number;
    images?: string[];
    currency: string;
    is_sellable?: boolean;
}

interface Customer {
    id: number;
    name: string;
    email?: string;
    phone?: string;
    credit_limit?: number;
}

interface CartItem {
    inventory_item_id: number;
    item_name: string;
    sku?: string;
    barcode?: string;
    quantity: number;
    unit: string;
    price_level: string;
    unit_price: number;
    discount_amount: number;
    tax_amount: number;
    total_price: number;
}

interface Payment {
    payment_method: string;
    amount: number;
    change_amount: number;
    mobile_money_provider?: string;
    transaction_reference?: string;
    notes?: string;
}

interface Sale {
    id: number;
    sale_number: string;
    customer?: Customer;
    total_amount: number;
    sale_date: string;
}

interface Currency {
    id: number;
    code: string;
    name: string;
    symbol: string;
    rate_to_usd: number;
    is_default: boolean;
    is_active: boolean;
    decimal_places: number;
}

interface Props {
    products: InventoryItem[];
    categories: string[];
    customers: Customer[];
    recentSales: Sale[];
    currencies: Currency[];
    noFarm?: boolean;
}

export default function PosIndex({ products: initialProducts, categories, customers, recentSales, currencies = [], noFarm }: Props) {
    const [products, setProducts] = useState<InventoryItem[]>(initialProducts);
    const [filteredProducts, setFilteredProducts] = useState<InventoryItem[]>(initialProducts);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [cart, setCart] = useState<CartItem[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [showReceipt, setShowReceipt] = useState(false);
    const [completedSale, setCompletedSale] = useState<any>(null);
    const [processing, setProcessing] = useState(false);
    const [customPaymentAmount, setCustomPaymentAmount] = useState<string>('');
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('cash');
    const quickAmounts = [5, 10, 20, 50, 100];
    
    // Currency state
    const defaultCurrency = currencies && currencies.length > 0 
        ? (currencies.find(c => c.is_default) || currencies[0])
        : { id: 0, code: 'USD', name: 'US Dollar', symbol: '$', rate_to_usd: 1, is_default: true, is_active: true, decimal_places: 2 };
    const [selectedCurrency, setSelectedCurrency] = useState<Currency>(defaultCurrency);

    // Currency conversion functions
    const convertPrice = (price: number, fromCurrency: string = 'USD', toCurrency: Currency): number => {
        // Ensure price is a valid number
        const numPrice = Number(price);
        if (isNaN(numPrice) || numPrice < 0) {
            return 0;
        }
        
        if (fromCurrency === toCurrency.code) {
            return numPrice;
        }
        
        // Find from currency
        const from = currencies && currencies.length > 0 
            ? (currencies.find(c => c.code === fromCurrency) || defaultCurrency)
            : defaultCurrency;
        
        // Ensure rate is valid
        const fromRate = Number(from.rate_to_usd) || 1;
        const toRate = Number(toCurrency.rate_to_usd) || 1;
        
        // Convert to USD first, then to target currency
        const usdPrice = from.code === 'USD' ? numPrice : numPrice / fromRate;
        const convertedPrice = toCurrency.code === 'USD' ? usdPrice : usdPrice * toRate;
        
        // Return 0 if conversion results in invalid number
        return isNaN(convertedPrice) ? 0 : convertedPrice;
    };

    const formatPrice = (price: number | null | undefined, currency: Currency): string => {
        // Handle null, undefined, or non-number values
        if (price === null || price === undefined || isNaN(Number(price))) {
            return currency.symbol === '$' ? '$0.00' : `0.00 ${currency.symbol}`;
        }
        
        const numPrice = Number(price);
        const formatted = numPrice.toFixed(currency.decimal_places);
        if (currency.symbol === '$') {
            return `${currency.symbol}${formatted}`;
        }
        return `${formatted} ${currency.symbol}`;
    };

    // Handle currency change
    const handleCurrencyChange = (currencyCode: string) => {
        if (!currencies || currencies.length === 0) return;
        
        const newCurrency = currencies.find(c => c.code === currencyCode);
        if (!newCurrency) return;

        // Convert cart prices
        const convertedCart = cart.map(item => {
            const convertedPrice = convertPrice(item.unit_price, selectedCurrency.code, newCurrency);
            return {
                ...item,
                unit_price: convertedPrice,
                total_price: convertedPrice * item.quantity - item.discount_amount + item.tax_amount,
            };
        });

        setCart(convertedCart);
        setSelectedCurrency(newCurrency);
        toast.success(`Currency changed to ${newCurrency.name}`);
    };

    const normalizeQuantity = (value: number): number => {
        if (isNaN(value) || value < 1) {
            return 1;
        }
        return Math.floor(value);
    };

    // Filter products by category and search
    useEffect(() => {
        let filtered = products;
        
        if (selectedCategory !== 'all') {
            filtered = filtered.filter(p => p.category === selectedCategory);
        }
        
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(p => 
                p.name.toLowerCase().includes(query) ||
                p.sku?.toLowerCase().includes(query) ||
                p.barcode?.toLowerCase().includes(query)
            );
        }
        
        setFilteredProducts(filtered);
    }, [products, selectedCategory, searchQuery]);

    // Handle barcode scanning
    const handleBarcodeScan = useCallback(async (barcode: string) => {
        try {
            const response = await fetch(`/pos/product/barcode/${barcode}`);
            if (response.ok) {
                const product = await response.json();
                // Add to cart will be called directly, not through callback
                // This is fine as it's a user action
                setSearchQuery('');
            } else {
                toast.error('Product not found');
            }
        } catch (error) {
            toast.error('Error scanning barcode');
        }
    }, []);

    // Add product to cart
    const addToCart = (product: InventoryItem, quantity: number = 1, priceLevel: string = 'retail') => {
        const normalizedQuantity = normalizeQuantity(quantity);

        if (product.is_sellable === false) {
            toast.error('Product is not sellable');
            return;
        }

        if (product.quantity < normalizedQuantity) {
            toast.error(`Insufficient stock. Available: ${product.quantity}`);
            return;
        }

        const basePrice = product[`${priceLevel}_price` as keyof InventoryItem] as number || product.retail_price || 0;
        if (!basePrice) {
            toast.error('Price not set for this product');
            return;
        }

        // Convert price from product's currency to selected currency
        const price = convertPrice(basePrice, product.currency, selectedCurrency);

        const existingItem = cart.find(item => 
            item.inventory_item_id === product.id && item.price_level === priceLevel
        );

        if (existingItem) {
            const newQuantity = normalizeQuantity(existingItem.quantity + normalizedQuantity);
            if (product.quantity < newQuantity) {
                toast.error(`Insufficient stock. Available: ${product.quantity}`);
                return;
            }
            updateCartItem(existingItem, { quantity: newQuantity });
            toast.success(`Updated ${product.name} quantity`);
        } else {
            const newItem: CartItem = {
                inventory_item_id: product.id,
                item_name: product.name,
                sku: product.sku,
                barcode: product.barcode,
                quantity: normalizedQuantity,
                unit: product.unit,
                price_level: priceLevel,
                unit_price: price,
                discount_amount: 0,
                tax_amount: 0,
                total_price: price * normalizedQuantity,
            };
            setCart([...cart, newItem]);
            toast.success(`${product.name} added to cart`);
        }
    };

    // Update cart item
    const updateCartItem = (item: CartItem, updates: Partial<CartItem>) => {
        setCart(cart.map(i => {
            if (i.inventory_item_id === item.inventory_item_id && i.price_level === item.price_level) {
                const newQuantity = updates.quantity !== undefined ? normalizeQuantity(updates.quantity) : i.quantity;
                const newUnitPrice = updates.unit_price ?? i.unit_price;
                const newDiscount = updates.discount_amount ?? i.discount_amount;
                const newTax = updates.tax_amount ?? i.tax_amount;

                return {
                    ...i,
                    ...updates,
                    quantity: newQuantity,
                    unit_price: newUnitPrice,
                    discount_amount: newDiscount,
                    tax_amount: newTax,
                    total_price: newUnitPrice * newQuantity - newDiscount + newTax,
                };
            }
            return i;
        }));
    };

    // Remove from cart
    const removeFromCart = (item: CartItem) => {
        setCart(cart.filter(i => 
            !(i.inventory_item_id === item.inventory_item_id && i.price_level === item.price_level)
        ));
        toast.success('Item removed from cart');
    };

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
    const totalDiscount = cart.reduce((sum, item) => sum + item.discount_amount, 0);
    const totalTax = cart.reduce((sum, item) => sum + item.tax_amount, 0);
    const total = subtotal - totalDiscount + totalTax;

    // Calculate payment total
    const paymentTotal = payments.reduce((sum, p) => sum + p.amount, 0);
    const change = paymentTotal > total ? paymentTotal - total : 0;
    const remaining = Math.max(total - paymentTotal, 0);
    const amountInputNumber = parseFloat(customPaymentAmount);
    const amountInputValid = !isNaN(amountInputNumber) && amountInputNumber > 0;
    const inputChange = amountInputValid && amountInputNumber > total ? amountInputNumber - total : 0;
    const displayedChange = payments.length > 0 ? change : inputChange;
    const canCompleteSale = payments.length > 0 ? paymentTotal >= total : amountInputValid && amountInputNumber >= total;

    useEffect(() => {
        if (payments.length === 0) {
            setCustomPaymentAmount(prev => {
                const formatted = total.toFixed(selectedCurrency.decimal_places);
                return prev === formatted ? prev : formatted;
            });
        }
    }, [total, selectedCurrency.decimal_places, payments.length]);

    const buildPayment = (method: string, amount: number, existingPayments: Payment[] = payments): Payment => {
        const existingTotal = existingPayments.reduce((sum, p) => sum + p.amount, 0);
        const remainingAmount = Math.max(total - existingTotal, 0);
        const payment: Payment = {
            payment_method: method,
            amount,
            change_amount: amount > remainingAmount ? amount - remainingAmount : 0,
        };

        if (method === 'mobile_money') {
            payment.mobile_money_provider = 'Ecocash';
        }

        return payment;
    };

    // Add payment
    const addPayment = (method: string, amount: number, replace: boolean = false) => {
        if (amount <= 0) {
            toast.error('Payment amount must be greater than 0');
            return;
        }

        const basePayments = replace ? [] : payments;
        const newPayment = buildPayment(method, amount, basePayments);
        setPayments(replace ? [newPayment] : [...payments, newPayment]);
    };

    const resolvePaymentAmount = (): number => {
        const parsed = parseFloat(customPaymentAmount);
        if (isNaN(parsed) || parsed <= 0) {
            return total;
        }
        return parsed;
    };

    const handlePaymentMethodClick = (method: string) => {
        if (method === 'account' && !selectedCustomer) {
            toast.error('Select a customer for account payments');
            return;
        }

        const amountValue = resolvePaymentAmount();
        addPayment(method, amountValue, true);
        setSelectedPaymentMethod(method);
    };

    // Remove payment
    const removePayment = (index: number) => {
        setPayments(payments.filter((_, i) => i !== index));
    };

    // Complete sale
    const completeSale = async () => {
        if (cart.length === 0) {
            toast.error('Cart is empty');
            return;
        }

        let effectivePayments = payments;
        if (effectivePayments.length === 0) {
            const defaultAmount = resolvePaymentAmount();
            const defaultPayment = buildPayment('cash', defaultAmount, []);
            effectivePayments = [defaultPayment];
            setPayments(effectivePayments);
            setSelectedPaymentMethod('cash');
        }

        const effectivePaymentTotal = effectivePayments.reduce((sum, p) => sum + p.amount, 0);

        if (effectivePaymentTotal < total) {
            toast.error('Payment total must equal or exceed sale total');
            return;
        }

        // Check customer credit limit if account payment
        const hasAccountPayment = effectivePayments.some(p => p.payment_method === 'account');
        if (hasAccountPayment && selectedCustomer) {
            if (selectedCustomer.credit_limit && total > selectedCustomer.credit_limit) {
                toast.error('Sale amount exceeds customer credit limit');
                return;
            }
        }

        setProcessing(true);

        try {
            const response = await fetch('/sales', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    customer_id: selectedCustomer?.id || null,
                    items: cart.map(item => ({
                        inventory_item_id: item.inventory_item_id,
                        quantity: item.quantity,
                        price_level: item.price_level,
                        unit_price: item.unit_price,
                        discount_amount: item.discount_amount,
                        tax_amount: item.tax_amount,
                    })),
                    subtotal,
                    tax_amount: totalTax,
                    discount_amount: totalDiscount,
                    total_amount: total,
                    currency: selectedCurrency.code,
                    payments: effectivePayments.map(p => ({
                        payment_method: p.payment_method,
                        amount: p.amount,
                        change_amount: p.change_amount,
                        mobile_money_provider: p.mobile_money_provider,
                        transaction_reference: p.transaction_reference,
                        notes: p.notes,
                    })),
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setCompletedSale(data.sale);
                setShowReceipt(true);
                setCart([]);
                setPayments([]);
                    setSelectedCustomer(null);
                    setSelectedPaymentMethod('cash');
                setSearchQuery('');
                toast.success('Sale completed successfully');
            } else {
                toast.error(data.message || 'Error completing sale');
            }
        } catch (error) {
            toast.error('Error completing sale');
        } finally {
            setProcessing(false);
        }
    };

    // Get price for product by level (converted to selected currency)
    const getProductPrice = (product: InventoryItem, level: string): number => {
        const price = product[`${level}_price` as keyof InventoryItem] as number | null | undefined;
        const basePrice = price || product.retail_price || 0;
        // Ensure basePrice is a valid number
        const numPrice = Number(basePrice);
        if (isNaN(numPrice) || numPrice < 0) {
            return 0;
        }
        // Convert from product's currency to selected currency
        return convertPrice(numPrice, product.currency || 'USD', selectedCurrency);
    };

    // Check if product is low stock
    const isLowStock = (product: InventoryItem): boolean => {
        return product.minimum_stock_level ? product.quantity <= product.minimum_stock_level : false;
    };

    // Check if product is out of stock
    const isOutOfStock = (product: InventoryItem): boolean => {
        return product.quantity <= 0;
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Point of Sale" />
                <div className="py-12">
                    <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                        <Card>
                            <CardContent className="p-6">
                                <p className="text-center text-gray-500">Please select a farm first.</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout fullWidth>
            <Head title="Point of Sale" />
            <div className="h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
                {/* Header */}
                <div className="bg-white border-b shadow-sm px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-primary/10 rounded-lg">
                                    <ScanLine className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900">Point of Sale</h1>
                                    <p className="text-sm text-gray-500">Complete sales quickly and efficiently</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <Label className="text-sm text-gray-600 font-medium">Currency:</Label>
                                <Select value={selectedCurrency.code} onValueChange={handleCurrencyChange}>
                                    <SelectTrigger className="w-36 h-9 font-medium">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {currencies && currencies.length > 0 ? (
                                            currencies.map(currency => (
                                                <SelectItem key={currency.id} value={currency.code}>
                                                    {currency.code} ({currency.symbol})
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <SelectItem value="USD">USD ($)</SelectItem>
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                            <Badge variant="outline" className="px-3 py-1">
                                <Package className="h-3 w-3 mr-1" />
                                {products.length} Products
                            </Badge>
                            <Button variant="outline" onClick={() => router.visit('/sales')}>
                                <Receipt className="h-4 w-4 mr-2" />
                                View Sales
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 grid grid-cols-12 gap-4 p-4 overflow-hidden">
                    {/* Left Panel - Products */}
                    <div className="col-span-7 flex flex-col gap-4 overflow-hidden">
                        {/* Search and Filters */}
                        <Card className="shadow-sm border-0">
                            <CardContent className="p-4">
                                <div className="flex gap-3">
                                    <div className="flex-1 relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                        <Input
                                            placeholder="Search by name, SKU, or scan barcode..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pl-10 h-11 text-base"
                                            onKeyPress={async (e) => {
                                                if (e.key === 'Enter' && searchQuery.length > 0) {
                                                    try {
                                                        const response = await fetch(`/pos/product/barcode/${searchQuery}`);
                                                        if (response.ok) {
                                                            const product = await response.json();
                                                            addToCart(product, 1, 'retail');
                                                            setSearchQuery('');
                                                        } else {
                                                            toast.error('Product not found');
                                                        }
                                                    } catch (error) {
                                                        toast.error('Error scanning barcode');
                                                    }
                                                }
                                            }}
                                        />
                                        {searchQuery && (
                                            <button
                                                onClick={() => setSearchQuery('')}
                                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                        <SelectTrigger className="w-48 h-11">
                                            <SelectValue placeholder="All Categories" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Categories</SelectItem>
                                            {categories.map(cat => (
                                                <SelectItem key={cat} value={cat}>
                                                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                {searchQuery && (
                                    <div className="mt-2 text-sm text-gray-500">
                                        Found {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Product Grid */}
                        <Card className="flex-1 overflow-hidden shadow-sm border-0">
                            <CardHeader className="border-b bg-white">
                                <div className="flex flex-wrap items-center gap-4 justify-between">
                                    <CardTitle className="text-lg">Products</CardTitle>
                                    <div className="flex-1 flex justify-center min-w-[200px]">
                                        <Select
                                            value={selectedCustomer ? selectedCustomer.id.toString() : 'walk-in'}
                                            onValueChange={(value) => {
                                                if (value === 'walk-in') {
                                                    setSelectedCustomer(null);
                                                    return;
                                                }
                                                const customer = customers.find(c => c.id.toString() === value);
                                                setSelectedCustomer(customer || null);
                                            }}
                                        >
                                            <SelectTrigger className="w-full max-w-xs">
                                                <SelectValue placeholder="Walk-in Customer" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="walk-in">Walk-in Customer</SelectItem>
                                                {customers.map(customer => (
                                                    <SelectItem key={customer.id} value={customer.id.toString()}>
                                                        {customer.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <Badge variant="secondary">{filteredProducts.length} items</Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 overflow-y-auto h-full bg-gray-50">
                                {filteredProducts.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                                        <Package className="h-16 w-16 text-gray-300 mb-4" />
                                        <p className="text-lg font-medium text-gray-500">No products found</p>
                                        <p className="text-sm text-gray-400 mt-1">Try adjusting your search or category filter</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 xl:gap-4">
                                        {filteredProducts.map(product => {
                                            const isOut = isOutOfStock(product);
                                            const isLow = isLowStock(product);
                                            const productImage = '/images/logo2.png';
                                            return (
                                                <div
                                                    key={product.id}
                                                    className={`group relative border rounded-lg p-3 bg-white hover:shadow-lg cursor-pointer transition-all duration-200 ${
                                                        isOut ? 'opacity-60 cursor-not-allowed' : 'hover:border-primary hover:-translate-y-1'
                                                    }`}
                                                    onClick={() => !isOut && addToCart(product, 1, 'retail')}
                                                >
                                                    <div className="relative w-full h-32 mb-2 rounded-lg overflow-hidden bg-gray-100">
                                                        <img
                                                            src={productImage}
                                                            alt={product.name}
                                                            className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-200"
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <h3 className="font-semibold text-sm text-gray-900 line-clamp-2 min-h-[2rem]">
                                                            {product.name}
                                                        </h3>
                                                        <div className="flex items-center justify-between">
                                                            <div className="text-xs text-gray-500">
                                                                Stock: <span className={`font-medium ${isOut ? 'text-red-600' : isLow ? 'text-yellow-600' : 'text-green-600'}`}>
                                                                    {product.quantity} {product.unit}
                                                                </span>
                                                            </div>
                                                            {product.sku && (
                                                                <Badge variant="outline" className="text-xs">
                                                                    {product.sku}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center justify-between pt-1">
                                                            <div className="text-lg font-bold text-primary">
                                                                {formatPrice(getProductPrice(product, 'retail'), selectedCurrency)}
                                                            </div>
                                                            {isOut ? (
                                                                <Badge variant="destructive" className="text-xs">
                                                                    <AlertTriangle className="h-3 w-3 mr-1" />
                                                                    Out of Stock
                                                                </Badge>
                                                            ) : isLow ? (
                                                                <Badge variant="outline" className="text-xs border-yellow-300 text-yellow-700">
                                                                    <AlertTriangle className="h-3 w-3 mr-1" />
                                                                    Low Stock
                                                                </Badge>
                                                            ) : (
                                                                <Badge variant="outline" className="text-xs border-green-300 text-green-700">
                                                                    In Stock
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Panel - Cart, Payment */}
                    <div className="col-span-5 flex flex-col gap-4 overflow-hidden">
                        {/* Shopping Cart */}
                        <Card className="flex-1 overflow-hidden shadow-sm border-0">
                            <CardHeader className="border-b bg-white pb-3">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <div className="p-1.5 bg-green-100 rounded-lg">
                                            <ShoppingCart className="h-4 w-4 text-green-600" />
                                        </div>
                                        Cart
                                    </CardTitle>
                                    <Badge variant="secondary" className="text-sm">
                                        {cart.length} {cart.length === 1 ? 'item' : 'items'}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 overflow-y-auto h-full bg-gray-50">
                                {cart.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                                        <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
                                        <p className="text-lg font-medium text-gray-500">Cart is empty</p>
                                        <p className="text-sm text-gray-400 mt-1">Add products to get started</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {cart.map((item, index) => {
                                            const product = products.find(p => p.id === item.inventory_item_id);
                                            return (
                                                <div key={index} className="bg-white border rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow">
                                                    <div className="flex items-start gap-2">
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2 justify-between">
                                                                <div className="font-semibold text-sm text-gray-900 truncate">{item.item_name}</div>
                                                                <div className="flex items-center gap-1 shrink-0">
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        className="h-7 w-7 p-0"
                                                                        onClick={() => updateCartItem(item, { quantity: Math.max(1, normalizeQuantity(item.quantity) - 1) })}
                                                                    >
                                                                        <Minus className="h-3 w-3" />
                                                                    </Button>
                                                                    <Input
                                                                        type="number"
                                                                        value={item.quantity}
                                                                        onChange={(e) => {
                                                                            const value = parseInt(e.target.value, 10);
                                                                            updateCartItem(item, { quantity: isNaN(value) ? 1 : value });
                                                                        }}
                                                                        className="w-16 text-center h-7 text-xs font-medium"
                                                                        min="1"
                                                                        step="1"
                                                                    />
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        className="h-7 w-7 p-0"
                                                                        onClick={() => updateCartItem(item, { quantity: normalizeQuantity(item.quantity) + 1 })}
                                                                    >
                                                                        <Plus className="h-3 w-3" />
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 mt-1">
                                                                <Badge variant="outline" className="text-xs">
                                                                    {item.price_level}
                                                                </Badge>
                                                                <span className="text-xs text-gray-500">
                                                                    {formatPrice(item.unit_price, selectedCurrency)}/{item.unit}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                            onClick={() => removeFromCart(item)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                    <div className="flex items-center justify-between mt-2">
                                                        <div className="text-xs text-gray-500">
                                                            Total
                                                        </div>
                                                        <div className="font-bold text-base text-primary">
                                                            {formatPrice(item.total_price, selectedCurrency)}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Totals */}
                        <Card className="shadow-sm border-0 bg-gradient-to-br from-primary/5 to-primary/10">
                            <CardContent className="p-4 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Subtotal:</span>
                                    <span className="font-medium">{formatPrice(subtotal, selectedCurrency)}</span>
                                </div>
                                {totalDiscount > 0 && (
                                    <div className="flex justify-between text-sm text-green-600">
                                        <span>Discount:</span>
                                        <span className="font-medium">-{formatPrice(totalDiscount, selectedCurrency)}</span>
                                    </div>
                                )}
                                {totalTax > 0 && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Tax:</span>
                                        <span className="font-medium">{formatPrice(totalTax, selectedCurrency)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-xl border-t border-primary/20 pt-2 mt-2">
                                    <span className="text-gray-900">Total:</span>
                                    <span className="text-primary">{formatPrice(total, selectedCurrency)}</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Payment Panel */}
                        <Card className="shadow-sm border-0">
                            <CardHeader className="border-b bg-white pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <div className="p-1.5 bg-purple-100 rounded-lg">
                                        <CreditCard className="h-4 w-4 text-purple-600" />
                                    </div>
                                    Payment
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-4 space-y-3">
                                <div className="space-y-2">
                                    <div className="rounded-xl border border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10 p-4">
                                        <div className="text-xs uppercase tracking-wide text-gray-600">Amount Due</div>
                                        <div className="text-2xl font-bold text-primary">
                                            {formatPrice(total, selectedCurrency)}
                                        </div>
                                        <div className="text-xs text-green-600 mt-1">
                                            Change: {formatPrice(displayedChange, selectedCurrency)}
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                            Amount Received
                                        </Label>
                                        <div className="flex gap-2">
                                            <Input
                                                type="number"
                                                inputMode="decimal"
                                                value={customPaymentAmount}
                                                onChange={(e) => setCustomPaymentAmount(e.target.value)}
                                                className="h-10"
                                                min="0"
                                                step="0.01"
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="h-10 whitespace-nowrap"
                                                onClick={() => setCustomPaymentAmount(
                                                    remaining > 0
                                                        ? remaining.toFixed(selectedCurrency.decimal_places)
                                                        : total.toFixed(selectedCurrency.decimal_places)
                                                )}
                                            >
                                                Next Amount
                                            </Button>
                                        </div>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {quickAmounts.map((amount) => (
                                                <Button
                                                    key={amount}
                                                    type="button"
                                                    variant="secondary"
                                                    className="h-8 text-xs px-3"
                                                onClick={() => setCustomPaymentAmount(amount.toFixed(selectedCurrency.decimal_places))}
                                                >
                                                    {selectedCurrency.symbol}{amount}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <Button 
                                        variant="outline" 
                                        className={`h-12 border-2 transition ${selectedPaymentMethod === 'cash' ? 'bg-green-500 text-white border-green-500 hover:bg-green-500' : 'hover:border-green-500 hover:bg-green-50'}`}
                                        onClick={() => handlePaymentMethodClick('cash')}
                                    >
                                        <DollarSign className="h-4 w-4 mr-2" />
                                        Cash
                                    </Button>
                                    <Button 
                                        variant="outline" 
                                        className={`h-12 border-2 transition ${selectedPaymentMethod === 'card' ? 'bg-blue-500 text-white border-blue-500 hover:bg-blue-500' : 'hover:border-blue-500 hover:bg-blue-50'}`}
                                        onClick={() => handlePaymentMethodClick('card')}
                                    >
                                        <CreditCard className="h-4 w-4 mr-2" />
                                        Card
                                    </Button>
                                    <Button 
                                        variant="outline" 
                                        className={`h-12 border-2 transition ${selectedPaymentMethod === 'mobile_money' ? 'bg-purple-500 text-white border-purple-500 hover:bg-purple-500' : 'hover:border-purple-500 hover:bg-purple-50'}`}
                                        onClick={() => handlePaymentMethodClick('mobile_money')}
                                    >
                                        <TrendingUp className="h-4 w-4 mr-2" />
                                        Mobile Money
                                    </Button>
                                    <Button 
                                        variant="outline" 
                                        className={`h-12 border-2 transition ${selectedPaymentMethod === 'bank_transfer' ? 'bg-indigo-500 text-white border-indigo-500 hover:bg-indigo-500' : 'hover:border-indigo-500 hover:bg-indigo-50'}`}
                                        onClick={() => handlePaymentMethodClick('bank_transfer')}
                                    >
                                        <CreditCard className="h-4 w-4 mr-2" />
                                        Bank Transfer
                                    </Button>
                                    {selectedCustomer && (
                                        <Button
                                            variant="outline"
                                            className={`col-span-2 h-12 border-2 transition ${selectedPaymentMethod === 'account' ? 'bg-orange-500 text-white border-orange-500 hover:bg-orange-500' : 'hover:border-orange-500 hover:bg-orange-50'}`}
                                            onClick={() => handlePaymentMethodClick('account')}
                                        >
                                            <User className="h-4 w-4 mr-2" />
                                            Account (Customer)
                                        </Button>
                                    )}
                                </div>
                                
                                {payments.length > 0 && (
                                    <div className="space-y-2 border-t pt-3">
                                        {payments.map((payment, index) => (
                                            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm">
                                                <span className="font-medium">
                                                    {payment.payment_method.replace('_', ' ').toUpperCase()}: 
                                                    <span className="ml-1">{formatPrice(payment.amount, selectedCurrency)}</span>
                                                </span>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                    onClick={() => removePayment(index)}
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        ))}
                                        <div className="flex justify-between font-bold text-base border-t pt-2">
                                            <span>Paid:</span>
                                            <span className="text-green-600">{formatPrice(paymentTotal, selectedCurrency)}</span>
                                        </div>
                                        {displayedChange > 0 && (
                                            <div className="flex justify-between text-green-600 font-semibold bg-green-50 p-2 rounded-lg">
                                                <span>Change:</span>
                                                <span>{formatPrice(displayedChange, selectedCurrency)}</span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <Button
                                    className="w-full h-12 text-base font-semibold shadow-lg"
                                    size="lg"
                                    onClick={completeSale}
                                    disabled={processing || cart.length === 0 || !canCompleteSale}
                                >
                                    {processing ? (
                                        <>Processing...</>
                                    ) : (
                                        <>
                                            <Check className="h-5 w-5 mr-2" />
                                            Complete Sale
                                        </>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Receipt Dialog */}
            <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-2xl">Receipt</DialogTitle>
                    </DialogHeader>
                    {completedSale && (
                        <div className="space-y-4">
                            <div className="text-center border-b pb-4">
                                <h2 className="text-3xl font-bold mb-2">Receipt</h2>
                                <p className="text-sm text-gray-500 font-medium">Sale #{completedSale.sale_number}</p>
                                <p className="text-sm text-gray-500">
                                    {new Date(completedSale.sale_date).toLocaleDateString()} {new Date(completedSale.sale_time).toLocaleTimeString()}
                                </p>
                            </div>
                            {completedSale.customer && (
                                <div className="border-b pb-3">
                                    <p className="font-semibold text-gray-900">Customer: {completedSale.customer.name}</p>
                                </div>
                            )}
                            <div className="border-b pb-3">
                                <h3 className="font-bold mb-3 text-lg">Items:</h3>
                                {completedSale.items?.map((item: any, index: number) => (
                                    <div key={index} className="flex justify-between text-sm mb-2 pb-2 border-b last:border-0">
                                        <div>
                                            <span className="font-medium">{item.item_name}</span>
                                            <span className="text-gray-500 ml-2">x {item.quantity} {item.unit}</span>
                                        </div>
                                        <span className="font-semibold">
                                            {(() => {
                                                const saleCurrency = currencies.find(c => c.code === completedSale.currency) || selectedCurrency;
                                                return formatPrice(item.total_price, saleCurrency);
                                            })()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="border-b pb-3 space-y-2">
                                <div className="flex justify-between">
                                    <span>Subtotal:</span>
                                    <span className="font-medium">
                                        {(() => {
                                            const saleCurrency = currencies.find(c => c.code === completedSale.currency) || selectedCurrency;
                                            return formatPrice(completedSale.subtotal, saleCurrency);
                                        })()}
                                    </span>
                                </div>
                                {completedSale.discount_amount > 0 && (
                                    <div className="flex justify-between text-green-600">
                                        <span>Discount:</span>
                                        <span className="font-medium">
                                            {(() => {
                                                const saleCurrency = currencies.find(c => c.code === completedSale.currency) || selectedCurrency;
                                                return '-' + formatPrice(completedSale.discount_amount, saleCurrency);
                                            })()}
                                        </span>
                                    </div>
                                )}
                                {completedSale.tax_amount > 0 && (
                                    <div className="flex justify-between">
                                        <span>Tax:</span>
                                        <span className="font-medium">
                                            {(() => {
                                                const saleCurrency = currencies.find(c => c.code === completedSale.currency) || selectedCurrency;
                                                return formatPrice(completedSale.tax_amount, saleCurrency);
                                            })()}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-xl border-t pt-2 mt-2">
                                    <span>Total:</span>
                                    <span className="text-primary">
                                        {(() => {
                                            const saleCurrency = currencies.find(c => c.code === completedSale.currency) || selectedCurrency;
                                            return formatPrice(completedSale.total_amount, saleCurrency);
                                        })()}
                                    </span>
                                </div>
                            </div>
                            {completedSale.payments && completedSale.payments.length > 0 && (
                                <div className="border-b pb-3">
                                    <h3 className="font-bold mb-2">Payments:</h3>
                                    {completedSale.payments.map((payment: any, index: number) => (
                                        <div key={index} className="flex justify-between text-sm mb-1">
                                            <span>{payment.payment_method.replace('_', ' ').toUpperCase()}</span>
                                            <span className="font-semibold">
                                                {(() => {
                                                    const saleCurrency = currencies.find(c => c.code === completedSale.currency) || selectedCurrency;
                                                    return formatPrice(payment.amount, saleCurrency);
                                                })()}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {completedSale.fiscal_receipt_number && (
                                <div className="text-center text-sm text-gray-500 border-t pt-3">
                                    Fiscal Receipt: <span className="font-medium">{completedSale.fiscal_receipt_number}</span>
                                </div>
                            )}
                            <div className="flex gap-2 pt-4">
                                <Button variant="outline" onClick={() => window.print()} className="flex-1">
                                    <Receipt className="h-4 w-4 mr-2" />
                                    Print
                                </Button>
                                <Button variant="default" onClick={() => setShowReceipt(false)} className="flex-1">
                                    Close
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </AuthenticatedLayout>
    );
}
