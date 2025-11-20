import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, TrendingUp, TrendingDown, DollarSign, Activity, Calendar, Filter, Search } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface Transaction {
    id: number;
    transaction_date: string;
    type: string;
    category: string;
    description: string;
    amount: number;
    currency: string;
    payment_method: string;
    financial_account?: { name: string };
    supplier?: { name: string };
    customer?: { name: string };
    reference_number?: string;
    sale_id?: number;
    sale_reference?: string | null;
}

interface Summary {
    income: number;
    expenses: number;
    profit: number;
}

interface Stats {
    total_transactions: number;
    income: number;
    expenses: number;
    profit: number;
    by_type: Record<string, number>;
    recent_transactions: number;
}

interface FilterOption {
    value: string;
    label: string;
}

interface Props {
    transactions: PaginatedData<Transaction>;
    summary: Summary;
    stats?: Stats;
    noFarm?: boolean;
    filters?: {
        search?: string;
        type?: string;
        category?: string;
        from_date?: string;
        to_date?: string;
    };
    typeOptions?: FilterOption[];
    categoryOptions?: FilterOption[];
}

export default function Index({ transactions, summary, stats, noFarm, filters = {}, typeOptions = [], categoryOptions = [] }: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        type: filters.type || '',
        category: filters.category || '',
        from_date: filters.from_date || '',
        to_date: filters.to_date || '',
    });

    const handleInputChange = (field: keyof typeof localFilters, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        router.get('/transactions', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const extractSaleNumber = (description?: string) => {
        if (!description) return null;
        const match = description.match(/Sale\s+#(SALE-[A-Z0-9-]+)/i);
        return match ? match[1].toUpperCase() : null;
    };

    const renderDescription = (transaction: Transaction) => {
        const explicitReference = transaction.sale_reference
            || (transaction.reference_number?.startsWith('SALE-') ? transaction.reference_number : null);
        const inferredReference = explicitReference || extractSaleNumber(transaction.description);
        const description = transaction.description || '';

        if (!inferredReference) {
            return description || '-';
        }

        const token = `Sale #${inferredReference}`;
        const [before = '', after = ''] = description.includes(token)
            ? description.split(token)
            : [description, ''];

        const saleLink = transaction.sale_id ? `/sales/${transaction.sale_id}` : undefined;

        return (
            <span>
                {before}
                {saleLink ? (
                    <Link href={saleLink} className="text-primary hover:underline font-semibold">
                        {token}
                    </Link>
                ) : (
                    <span className="font-semibold text-muted-foreground">{token}</span>
                )}
                {after}
            </span>
        );
    };

    const resetFilters = () => {
        const cleared = {
            search: '',
            type: '',
            category: '',
            from_date: '',
            to_date: '',
        };
        setLocalFilters(cleared);
        router.get('/transactions', {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };
    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Financial Transactions
                        </h2>
                    </div>
                    <Link href="/transactions/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Transaction
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Transactions" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view transactions.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Total Income</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <TrendingUp className="h-6 w-6" />
                                        ${(stats.income || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-red-500 via-rose-500 to-pink-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-red-100">Total Expenses</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <TrendingDown className="h-6 w-6" />
                                        ${(stats.expenses || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className={`border-0 text-white shadow-lg ${
                                (stats.profit || 0) >= 0
                                    ? 'bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500'
                                    : 'bg-gradient-to-br from-amber-500 via-orange-500 to-red-500'
                            }`}>
                                <CardHeader className="pb-2">
                                    <CardDescription className={stats.profit >= 0 ? 'text-blue-100' : 'text-amber-100'}>
                                        Net Profit
                                    </CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <DollarSign className="h-6 w-6" />
                                        ${(stats.profit || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-purple-100">Total Transactions</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Activity className="h-6 w-6" />
                                        {stats.total_transactions || 0}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-purple-100">
                                    Recent (30 days): {stats.recent_transactions || 0}
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Filters */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Filter className="h-5 w-5" />
                                Filters
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                                <div className="space-y-2">
                                    <Label htmlFor="search">Search</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="search"
                                            placeholder="Description, reference..."
                                            value={localFilters.search}
                                            onChange={(e) => handleInputChange('search', e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="type">Type</Label>
                                    <Select
                                        value={localFilters.type}
                                        onValueChange={(value) => handleInputChange('type', value)}
                                    >
                                        <SelectTrigger id="type">
                                            <SelectValue placeholder="All types" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {typeOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="category">Category</Label>
                                    <Select
                                        value={localFilters.category}
                                        onValueChange={(value) => handleInputChange('category', value)}
                                    >
                                        <SelectTrigger id="category">
                                            <SelectValue placeholder="All categories" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categoryOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="from_date">From Date</Label>
                                    <Input
                                        id="from_date"
                                        type="date"
                                        value={localFilters.from_date}
                                        onChange={(e) => handleInputChange('from_date', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="to_date">To Date</Label>
                                    <Input
                                        id="to_date"
                                        type="date"
                                        value={localFilters.to_date}
                                        onChange={(e) => handleInputChange('to_date', e.target.value)}
                                    />
                                </div>

                                <div className="flex items-end gap-2">
                                    <Button onClick={applyFilters} className="flex-1">
                                        Apply
                                    </Button>
                                    <Button onClick={resetFilters} variant="outline">
                                        Reset
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Transactions Table */}
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Transaction History</CardTitle>
                            <CardDescription>
                                All financial transactions for the current period
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Account</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transactions.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                                No transactions found. Create your first transaction to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        transactions.data.map((transaction) => (
                                            <TableRow key={transaction.id}>
                                                <TableCell>
                                                    {new Date(transaction.transaction_date).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        transaction.type === 'income'
                                                            ? 'bg-green-100 text-green-800'
                                                            : transaction.type === 'expense'
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-blue-100 text-blue-800'
                                                    }`}>
                                                        {transaction.type}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="capitalize">{transaction.category}</TableCell>
                                                <TableCell>{renderDescription(transaction)}</TableCell>
                                                <TableCell className={`font-semibold ${
                                                    transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                    {transaction.type === 'income' ? '+' : '-'}
                                                    ${transaction.amount.toLocaleString()} {transaction.currency}
                                                </TableCell>
                                                <TableCell>{transaction.financial_account?.name || '-'}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>

                            {transactions.links && transactions.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {transactions.from} to {transactions.to} of {transactions.total} transactions
                                    </div>
                                    <div className="flex gap-2">
                                        {transactions.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-3 py-2 rounded ${
                                                    link.active
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'bg-background border hover:bg-accent'
                                                } ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
