import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, DollarSign, TrendingUp, Activity, CheckCircle } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Budget {
    id: number;
    name: string;
    fiscal_year: number;
    period: string;
    total_budget: number;
    spent_amount: number;
    currency: string;
    status: string;
    start_date: string;
    end_date: string;
}

interface Stats {
    total_budgets: number;
    active_budgets: number;
    total_budgeted: number;
    total_spent: number;
    total_budgeted_usd?: number;
    total_spent_usd?: number;
    by_status: Record<string, number>;
    by_currency?: Array<{
        currency: string;
        budgets_count: number;
        rate_to_usd?: number;
        total_budgeted: number;
        total_spent: number;
        total_budgeted_usd?: number;
        total_spent_usd?: number;
    }>;
}

interface Props {
    budgets: PaginatedData<Budget>;
    stats?: Stats;
    currencyRates?: Record<string, number>;
    noFarm?: boolean;
}

export default function Index({ budgets, stats, currencyRates = {}, noFarm }: Props) {
    const formatCurrency = (amount: number, currency: string) => {
        const normalizedCurrency = (currency || 'USD').toUpperCase();

        try {
            return new Intl.NumberFormat(undefined, {
                style: 'currency',
                currency: normalizedCurrency,
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }).format(Number(amount || 0));
        } catch {
            return `${normalizedCurrency} ${Number(amount || 0).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}`;
        }
    };

    const formatUsd = (amount: number) =>
        new Intl.NumberFormat(undefined, {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Number(amount || 0));

    const toUsd = (amount: number, currency: string) => {
        const code = (currency || 'USD').toUpperCase();
        const rate = Number(currencyRates[code] ?? 1);
        const safeRate = rate > 0 ? rate : 1;
        return Number(amount || 0) / safeRate;
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this budget?')) {
            router.delete(`/budgets/${id}`);
        }
    };

    const getSpentPercentage = (spent: number, total: number) => {
        if (total === 0) return 0;
        return ((spent / total) * 100).toFixed(1);
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Budgets
                        </h2>
                    </div>
                    <Link href="/budgets/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Budget
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Budgets" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view budgets.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Total Budgets</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <DollarSign className="h-6 w-6" />
                                        {stats.total_budgets || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Active Budgets</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <CheckCircle className="h-6 w-6" />
                                        {stats.active_budgets || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-purple-100">Total Budgeted</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <TrendingUp className="h-6 w-6" />
                                        {formatUsd(stats.total_budgeted_usd || 0)}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-amber-100">Total Spent</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Activity className="h-6 w-6" />
                                        {formatUsd(stats.total_spent_usd || 0)}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    {stats?.by_currency && stats.by_currency.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="text-sm font-medium text-muted-foreground">By Currency</h3>
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {stats.by_currency.map((currencyStat) => (
                                    <Card key={currencyStat.currency} className="w-full">
                                        <CardHeader className="pb-2">
                                            <CardDescription>{currencyStat.currency}</CardDescription>
                                            <CardTitle className="text-xl">
                                                {formatCurrency(currencyStat.total_budgeted, currencyStat.currency)}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-1">
                                            <p className="text-sm text-muted-foreground">
                                                Budgets: {currencyStat.budgets_count}
                                            </p>
                                            <p className="text-sm">
                                                Spent: {formatCurrency(currencyStat.total_spent, currencyStat.currency)}
                                            </p>
                                            {currencyStat.currency !== 'USD' && (
                                                <p className="text-xs text-muted-foreground">
                                                    USD equivalent: {formatUsd(currencyStat.total_budgeted_usd ?? toUsd(currencyStat.total_budgeted, currencyStat.currency))}
                                                </p>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Budget Management</CardTitle>
                            <CardDescription>
                                Track and manage your farm budgets
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Fiscal Year</TableHead>
                                        <TableHead>Period</TableHead>
                                        <TableHead>Total Budget</TableHead>
                                        <TableHead>Spent</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {budgets.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No budgets found. Create your first budget to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        budgets.data.map((budget) => {
                                            const spentPercentage = getSpentPercentage(budget.spent_amount, budget.total_budget);
                                            return (
                                                <TableRow key={budget.id}>
                                                    <TableCell className="font-medium">{budget.name}</TableCell>
                                                    <TableCell>{budget.fiscal_year}</TableCell>
                                                    <TableCell className="capitalize">{budget.period}</TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-col">
                                                            <span>{formatCurrency(budget.total_budget, budget.currency)}</span>
                                                            {budget.currency.toUpperCase() !== 'USD' && (
                                                                <span className="text-xs text-muted-foreground">
                                                                    {formatUsd(toUsd(budget.total_budget, budget.currency))}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-col">
                                                            <span>{formatCurrency(budget.spent_amount, budget.currency)}</span>
                                                            {budget.currency.toUpperCase() !== 'USD' && (
                                                                <span className="text-xs text-muted-foreground">
                                                                    {formatUsd(toUsd(budget.spent_amount, budget.currency))}
                                                                </span>
                                                            )}
                                                            <span className="text-xs text-muted-foreground">
                                                                {spentPercentage}% used
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className={`px-2 py-1 text-xs rounded ${
                                                            budget.status === 'active' 
                                                                ? 'bg-green-100 text-green-800'
                                                                : budget.status === 'completed'
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : 'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {budget.status}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Link href={`/budgets/${budget.id}`}>
                                                                <Button variant="ghost" size="icon">
                                                                    <Eye className="h-4 w-4" />
                                                                </Button>
                                                            </Link>
                                                            <Link href={`/budgets/${budget.id}/edit`}>
                                                                <Button variant="ghost" size="icon">
                                                                    <Edit className="h-4 w-4" />
                                                                </Button>
                                                            </Link>
                                                            <Button 
                                                                variant="ghost" 
                                                                size="icon"
                                                                onClick={() => handleDelete(budget.id)}
                                                            >
                                                                <Trash2 className="h-4 w-4 text-red-600" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    )}
                                </TableBody>
                            </Table>

                            {budgets.links && budgets.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {budgets.from} to {budgets.to} of {budgets.total} budgets
                                    </div>
                                    <div className="flex gap-2">
                                        {budgets.links.map((link, index) => (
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
