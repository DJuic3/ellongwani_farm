import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { Eye, Receipt, TrendingUp, DollarSign, Wallet, ReceiptText } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
    ResponsiveContainer,
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    BarChart,
    Bar,
} from 'recharts';

interface Customer {
    id: number;
    name: string;
}

interface User {
    id: number;
    name: string;
}

interface Sale {
    id: number;
    sale_number: string;
    customer?: Customer;
    cashier?: User;
    sale_date: string;
    sale_time: string;
    subtotal: number | string;
    tax_amount: number | string;
    discount_amount: number | string;
    total_amount: number | string;
    currency: string;
    status: string;
    items_count?: number;
}

interface CurrencyOption {
    code: string;
    name: string;
    symbol: string;
}

interface CurrencyStat {
    currency: string;
    total: number;
    total_usd: number;
    sales_count: number;
}

interface PaymentStat {
    payment_method: string;
    currency: string;
    total: number;
    transactions: number;
    total_usd: number;
}

interface TrendPoint {
    date: string;
    total_usd: number;
    sales_count: number;
}

interface SalesStats {
    totals: {
        total_sales_usd: number;
        total_change_usd: number;
        receipt_tokens: number;
        total_sales_count: number;
    };
    currencies: CurrencyStat[];
    payment_methods: PaymentStat[];
    trend: TrendPoint[];
}

interface Props {
    sales: PaginatedData<Sale>;
    noFarm?: boolean;
    stats?: SalesStats;
    filters?: Record<string, string | null>;
    customers?: Customer[];
    cashiers?: User[];
    currencies?: CurrencyOption[];
    statuses?: string[];
}

export default function SalesIndex({
    sales,
    noFarm,
    stats,
    filters = {},
    customers = [],
    cashiers = [],
    currencies = [],
    statuses = [],
}: Props) {
    const page = usePage<any>();
    const salesData = sales || { data: [], links: [], from: 0, to: 0, total: 0 };

    const defaultStats: SalesStats = {
        totals: {
            total_sales_usd: 0,
            total_change_usd: 0,
            receipt_tokens: 0,
            total_sales_count: 0,
        },
        currencies: [],
        payment_methods: [],
        trend: [],
    };

    const statsData = stats || defaultStats;

    const initialFilterState = {
        search: filters?.search ?? '',
        customer_id: filters?.customer_id ?? '',
        cashier_id: filters?.cashier_id ?? '',
        status: filters?.status ?? '',
        currency: filters?.currency ?? '',
        date_from: filters?.date_from ?? '',
        date_to: filters?.date_to ?? '',
    };

    const [localFilters, setLocalFilters] = useState(initialFilterState);
    const [exportDialogOpen, setExportDialogOpen] = useState(false);
    const [exportSections, setExportSections] = useState<string[]>(['summary', 'currencies', 'payments']);

    useEffect(() => {
        const flashSuccess = page.props.flash?.success;
        const flashError = page.props.flash?.error;

        if (flashSuccess) toast.success(flashSuccess);
        if (flashError) toast.error(flashError);
    }, [page.props.flash?.success, page.props.flash?.error]);

    const exportOptions = [
        {
            value: 'summary',
            label: 'Summary totals',
            description: 'Overall USD totals, change, receipts, and transaction count.',
        },
        {
            value: 'currencies',
            label: 'Currency breakdown',
            description: 'Totals grouped by transaction currency.',
        },
        {
            value: 'payments',
            label: 'Payment methods',
            description: 'Totals grouped by payment method with USD conversions.',
        },
        {
            value: 'trend',
            label: 'Sales trend',
            description: 'Daily converted USD totals for the selected filters.',
        },
    ];

    useEffect(() => {
        setLocalFilters({
            search: filters?.search ?? '',
            customer_id: filters?.customer_id ?? '',
            cashier_id: filters?.cashier_id ?? '',
            status: filters?.status ?? '',
            currency: filters?.currency ?? '',
            date_from: filters?.date_from ?? '',
            date_to: filters?.date_to ?? '',
        });
    }, [filters]);

    const handleFilterChange = (field: string, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleSelectChange = (field: string, value: string) => {
        handleFilterChange(field, value === 'all' ? '' : value);
    };

    const applyFilters = () => {
        router.get('/sales', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = {
            search: '',
            customer_id: '',
            cashier_id: '',
            status: '',
            currency: '',
            date_from: '',
            date_to: '',
        };

        setLocalFilters(cleared);
        router.get('/sales', cleared, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleSectionToggle = (section: string) => {
        setExportSections((prev) =>
            prev.includes(section) ? prev.filter((value) => value !== section) : [...prev, section]
        );
    };

    const handleExport = () => {
        if (!exportSections.length) {
            return;
        }

        const params = new URLSearchParams();

        Object.entries(filters ?? {}).forEach(([key, value]) => {
            if (value) {
                params.append(key, String(value));
            }
        });

        exportSections.forEach((section) => params.append('sections[]', section));

        window.location.href = `/sales/export/stats?${params.toString()}`;
        setExportDialogOpen(false);
    };

    const usdFormatter = useMemo(
        () =>
            new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,
            }),
        []
    );

    const trendChartData = useMemo(
        () =>
            statsData.trend.map((point) => ({
                ...point,
                label: new Date(point.date).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                }),
            })),
        [statsData.trend]
    );

    const paymentSummary = useMemo(() => {
        const map = new Map<
            string,
            { payment_method: string; total_usd: number; transactions: number }
        >();

        statsData.payment_methods.forEach((item) => {
            const key = item.payment_method;

            if (!map.has(key)) {
                map.set(key, {
                    payment_method: key,
                    total_usd: 0,
                    transactions: 0,
                });
            }

            const entry = map.get(key)!;
            entry.total_usd += item.total_usd;
            entry.transactions += item.transactions;
        });

        return Array.from(map.values());
    }, [statsData.payment_methods]);

    const totalPaymentUsd = useMemo(
        () => paymentSummary.reduce((sum, entry) => sum + entry.total_usd, 0),
        [paymentSummary]
    );

    const paymentChartData = paymentSummary.map((item) => ({
        name: item.payment_method.replace('_', ' '),
        value: Number(item.total_usd.toFixed(2)),
        transactions: item.transactions,
    }));

    const formatAmount = (value: number | string | null | undefined): string => {
        if (value === null || value === undefined) {
            return '0.00';
        }

        const numeric = typeof value === 'number' ? value : parseFloat(value);
        if (Number.isNaN(numeric)) {
            return '0.00';
        }

        return numeric.toFixed(2);
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout>
                <Head title="Sales" />
                <div className="py-12 px-4 sm:px-6 lg:px-8">
                    <div className="max-w-3xl">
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
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Sales</h2>
                    <div className="flex items-center gap-2">
                        <Link href={route('sales.import')}>
                            <Button variant="outline">Import Excel</Button>
                        </Link>
                        <Button variant="outline" onClick={() => setExportDialogOpen(true)}>
                            Export Stats
                        </Button>
                        <Link href="/pos">
                            <Button>New Sale</Button>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Sales" />
            <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Export Sales Stats</DialogTitle>
                        <DialogDescription>Select which sections to include in the exported spreadsheet.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                        {exportOptions.map((option) => (
                            <label key={option.value} className="flex items-start gap-3 rounded border p-3">
                                <input
                                    type="checkbox"
                                    checked={exportSections.includes(option.value)}
                                    onChange={() => handleSectionToggle(option.value)}
                                    className="mt-1"
                                />
                                <div>
                                    <p className="text-sm font-medium">{option.label}</p>
                                    <p className="text-xs text-gray-500">{option.description}</p>
                                </div>
                            </label>
                        ))}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setExportDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleExport} disabled={!exportSections.length}>
                            Download CSV
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <div className="py-6">
                <div className="space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-4 lg:grid-cols-4">
                        <Card className="bg-gradient-to-br from-indigo-500 via-purple-500 to-sky-500 text-white shadow-lg border-0">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-white/80">Total Sales (USD)</CardDescription>
                                <CardTitle className="text-3xl font-bold">
                                    {usdFormatter.format(statsData.totals.total_sales_usd)}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm text-white/80">
                                <div className="flex items-center justify-between">
                                    <span>Transactions</span>
                                    <span className="font-semibold">{statsData.totals.total_sales_count}</span>
                                </div>
                                <p>Converted from active currencies</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-3">
                                <CardDescription>All Currencies</CardDescription>
                                <CardTitle className="text-2xl font-semibold text-slate-800">
                                    {statsData.currencies.length} markets
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {statsData.currencies.length ? (
                                    statsData.currencies.map((currency) => (
                                        <div key={currency.currency} className="flex items-center justify-between text-sm">
                                            <div>
                                                <p className="font-semibold text-gray-900">{currency.currency}</p>
                                                <p className="text-xs text-gray-500">{currency.sales_count} sales</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-gray-900">
                                                    {currency.currency} {formatAmount(currency.total)}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {usdFormatter.format(currency.total_usd)}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-500">No currency activity yet.</p>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-3">
                                <CardDescription>Total Change (USD)</CardDescription>
                                <CardTitle className="text-2xl font-semibold text-slate-800">
                                    {usdFormatter.format(statsData.totals.total_change_usd)}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-gray-600">
                                <p>Change recorded across all payment methods.</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-3">
                                <CardDescription>Receipt Tokens</CardDescription>
                                <CardTitle className="text-2xl font-semibold text-slate-800">
                                    {statsData.totals.receipt_tokens}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                <p className="text-gray-600">Digital receipts issued.</p>
                                {paymentSummary.slice(0, 3).map((method) => (
                                    <div key={method.payment_method} className="flex items-center justify-between text-xs text-gray-500">
                                        <span>{method.payment_method.replace('_', ' ').toUpperCase()}</span>
                                        <span className="font-semibold text-gray-800">
                                            {usdFormatter.format(method.total_usd)}
                                        </span>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Sales Trend (Converted USD)</CardTitle>
                                <CardDescription>Aggregated totals using current filters</CardDescription>
                            </CardHeader>
                            <CardContent className="h-72">
                                {trendChartData.length ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={trendChartData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="label" />
                                            <YAxis />
                                            <Tooltip formatter={(value: number) => usdFormatter.format(value)} />
                                            <Line type="monotone" dataKey="total_usd" stroke="#6366f1" strokeWidth={3} dot={false} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="flex h-full items-center justify-center text-sm text-gray-500">
                                        Not enough data for the selected filters.
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Payment Method Performance</CardTitle>
                                <CardDescription>Totals in USD equivalent</CardDescription>
                            </CardHeader>
                            <CardContent className="h-72">
                                {paymentChartData.length ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={paymentChartData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip formatter={(value: number) => usdFormatter.format(value)} />
                                            <Bar dataKey="value" fill="#f97316" radius={[6, 6, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="flex h-full items-center justify-center text-sm text-gray-500">
                                        No payments recorded yet.
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Sales Filters</CardTitle>
                            <CardDescription>Apply filters to refine stats and transactions</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="space-y-2">
                                    <Label htmlFor="search">Search Sale #</Label>
                                    <Input
                                        id="search"
                                        value={localFilters.search}
                                        onChange={(e) => handleFilterChange('search', e.target.value)}
                                        placeholder="Enter sale number"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Customer</Label>
                                    <Select
                                        value={localFilters.customer_id || 'all'}
                                        onValueChange={(value) => handleSelectChange('customer_id', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Customers" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Customers</SelectItem>
                                            {customers.map((customer) => (
                                                <SelectItem key={customer.id} value={customer.id.toString()}>
                                                    {customer.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Sales Person</Label>
                                    <Select
                                        value={localFilters.cashier_id || 'all'}
                                        onValueChange={(value) => handleSelectChange('cashier_id', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Users" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Users</SelectItem>
                                            {cashiers.map((cashier) => (
                                                <SelectItem key={cashier.id} value={cashier.id.toString()}>
                                                    {cashier.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Status</Label>
                                    <Select
                                        value={localFilters.status || 'all'}
                                        onValueChange={(value) => handleSelectChange('status', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Status</SelectItem>
                                            {statuses.map((status) => (
                                                <SelectItem key={status} value={status}>
                                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Currency</Label>
                                    <Select
                                        value={localFilters.currency || 'all'}
                                        onValueChange={(value) => handleSelectChange('currency', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Currencies" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Currencies</SelectItem>
                                            {currencies.map((currency) => (
                                                <SelectItem key={currency.code} value={currency.code}>
                                                    {currency.code} — {currency.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Date From</Label>
                                    <Input
                                        type="date"
                                        value={localFilters.date_from || ''}
                                        onChange={(e) => handleFilterChange('date_from', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Date To</Label>
                                    <Input
                                        type="date"
                                        value={localFilters.date_to || ''}
                                        onChange={(e) => handleFilterChange('date_to', e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <Button onClick={applyFilters}>Apply Filters</Button>
                                <Button variant="secondary" onClick={resetFilters}>
                                    Reset Filters
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {paymentSummary.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Payment Methods Breakdown</CardTitle>
                                <CardDescription>Share of converted totals</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    {paymentSummary.map((method) => {
                                        const percent =
                                            totalPaymentUsd > 0 ? (method.total_usd / totalPaymentUsd) * 100 : 0;
                                        return (
                                            <div
                                                key={method.payment_method}
                                                className="rounded-xl border p-4 shadow-sm bg-white"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-500">
                                                            {method.payment_method.replace('_', ' ').toUpperCase()}
                                                        </p>
                                                        <p className="text-2xl font-semibold text-gray-900">
                                                            {usdFormatter.format(method.total_usd)}
                                                        </p>
                                                    </div>
                                                    <span className="text-xs text-gray-500">
                                                        {method.transactions} txns
                                                    </span>
                                                </div>
                                                <div className="mt-2 h-2 w-full rounded-full bg-gray-100">
                                                    <div
                                                        className="h-full rounded-full bg-indigo-500"
                                                        style={{ width: `${percent}%` }}
                                                    />
                                                </div>
                                                <p className="mt-2 text-xs text-gray-500">
                                                    {percent.toFixed(1)}% of total
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle>Sales History</CardTitle>
                            <CardDescription>View all completed sales</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {salesData.data.length === 0 ? (
                                <div className="py-8 text-center text-gray-500">No sales found</div>
                            ) : (
                                <>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Sale Number</TableHead>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Customer</TableHead>
                                                <TableHead>Cashier</TableHead>
                                                <TableHead>Items</TableHead>
                                                <TableHead>Subtotal</TableHead>
                                                <TableHead>Tax</TableHead>
                                                <TableHead>Discount</TableHead>
                                                <TableHead>Total</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {salesData.data.map((sale) => (
                                                <TableRow key={sale.id}>
                                                    <TableCell className="font-medium">
                                                        <Link
                                                            href={`/sales/${sale.id}`}
                                                            className="text-blue-700 hover:text-blue-900 hover:underline"
                                                        >
                                                            {sale.sale_number}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell>
                                                        {new Date(sale.sale_date).toLocaleDateString()}{' '}
                                                        {new Date(sale.sale_time).toLocaleTimeString()}
                                                    </TableCell>
                                                    <TableCell>{sale.customer?.name || 'Walk-in'}</TableCell>
                                                    <TableCell>{sale.cashier?.name || 'N/A'}</TableCell>
                                                    <TableCell>{sale.items_count || 0}</TableCell>
                                                    <TableCell>
                                                        {sale.currency} {formatAmount(sale.subtotal)}
                                                    </TableCell>
                                                    <TableCell>
                                                        {sale.currency} {formatAmount(sale.tax_amount)}
                                                    </TableCell>
                                                    <TableCell>
                                                        {sale.currency} {formatAmount(sale.discount_amount)}
                                                    </TableCell>
                                                    <TableCell className="font-bold">
                                                        {sale.currency} {formatAmount(sale.total_amount)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <span
                                                            className={`px-2 py-1 rounded text-xs ${
                                                                sale.status === 'completed'
                                                                    ? 'bg-green-100 text-green-800'
                                                                    : sale.status === 'cancelled'
                                                                    ? 'bg-red-100 text-red-800'
                                                                    : 'bg-yellow-100 text-yellow-800'
                                                            }`}
                                                        >
                                                            {sale.status}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Link href={`/sales/${sale.id}`}>
                                                                <Button variant="ghost" size="sm">
                                                                    <Eye className="h-4 w-4" />
                                                                </Button>
                                                            </Link>
                                                            <Link href={`/sales/${sale.id}/reprint`}>
                                                                <Button variant="ghost" size="sm">
                                                                    <Receipt className="h-4 w-4" />
                                                                </Button>
                                                            </Link>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>

                                    {salesData.links && salesData.links.length > 0 && (
                                        <div className="mt-4 flex flex-col gap-3 text-sm text-gray-700 lg:flex-row lg:items-center lg:justify-between">
                                            <div>
                                                Showing {salesData.from} to {salesData.to} of {salesData.total} results
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {salesData.links.map((link: any, index: number) => (
                                                    <Button
                                                        key={index}
                                                        variant={link.active ? 'default' : 'outline'}
                                                        size="sm"
                                                        disabled={!link.url}
                                                        onClick={() => link.url && router.visit(link.url)}
                                                        dangerouslySetInnerHTML={{
                                                            __html: link.label
                                                                .replace('&laquo; Previous', 'Previous')
                                                                .replace('Next &raquo;', 'Next'),
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

