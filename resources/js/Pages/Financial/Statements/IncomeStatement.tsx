import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { useState } from 'react';

interface StatementRow {
    account_id: number;
    account_name: string;
    amount_usd: number;
    currency_breakdown: Array<{
        currency: string;
        amount: number;
    }>;
}

interface Props {
    noFarm?: boolean;
    fromDate: string;
    toDate: string;
    revenue: StatementRow[];
    expenses: StatementRow[];
    totals: {
        revenue_usd: number;
        expenses_usd: number;
        net_income_usd: number;
    };
    filters?: {
        from_date?: string;
        to_date?: string;
        search?: string;
        account_type?: string;
    };
    accountTypeOptions?: Array<{
        value: string;
        label: string;
    }>;
}

export default function IncomeStatement({
    noFarm,
    fromDate,
    toDate,
    revenue,
    expenses,
    totals,
    filters = {},
    accountTypeOptions = [],
}: Props) {
    const [from, setFrom] = useState(filters.from_date || fromDate);
    const [to, setTo] = useState(filters.to_date || toDate);
    const [search, setSearch] = useState(filters.search || '');
    const [accountType, setAccountType] = useState(filters.account_type || '');

    const apply = () => {
        router.get(
            '/financial-statements/income-statement',
            { from_date: from, to_date: to, search, account_type: accountType },
            { preserveState: true, preserveScroll: true },
        );
    };

    const reset = () => {
        setFrom(fromDate);
        setTo(toDate);
        setSearch('');
        setAccountType('');
        router.get(
            '/financial-statements/income-statement',
            { from_date: fromDate, to_date: toDate },
            { preserveState: true, preserveScroll: true },
        );
    };

    const renderBreakdown = (row: StatementRow) =>
        row.currency_breakdown.map((item, index) => (
            <div key={`${row.account_id}-${item.currency}-${index}`}>
                {item.currency}: {item.amount.toFixed(2)}
            </div>
        ));

    return (
        <AuthenticatedLayout
            fullWidth
            header={<h2 className="text-xl font-semibold leading-tight text-gray-900">Income Statement</h2>}
        >
            <Head title="Income Statement" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                            Please select a farm to view the income statement.
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Revenue Accounts</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">{revenue.length}</CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Expense Accounts</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">{expenses.length}</CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Total Revenue (USD)</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">{totals.revenue_usd.toFixed(2)}</CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Net Income (USD)</CardTitle>
                            </CardHeader>
                            <CardContent className={`text-2xl font-semibold ${totals.net_income_usd >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {totals.net_income_usd.toFixed(2)}
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Filters</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
                            <div className="space-y-2">
                                <Label htmlFor="from_date">From</Label>
                                <Input id="from_date" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="to_date">To</Label>
                                <Input id="to_date" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
                            </div>
                            <div className="space-y-2 lg:col-span-2">
                                <Label htmlFor="search">Search</Label>
                                <Input
                                    id="search"
                                    placeholder="Account or reference..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="account_type">Account Type</Label>
                                <Select
                                    value={accountType || 'all'}
                                    onValueChange={(value) => setAccountType(value === 'all' ? '' : value)}
                                >
                                    <SelectTrigger id="account_type">
                                        <SelectValue placeholder="All types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All types</SelectItem>
                                        {accountTypeOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-end gap-2">
                                <Button onClick={apply} className="flex-1">Apply</Button>
                                <Button onClick={reset} variant="outline">Reset</Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Revenue (USD equivalent)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Account</TableHead>
                                        <TableHead>Original Currency Totals</TableHead>
                                        <TableHead className="text-right">Amount USD</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {revenue.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center py-6 text-muted-foreground">No revenue lines.</TableCell>
                                        </TableRow>
                                    ) : (
                                        revenue.map((row) => (
                                            <TableRow key={row.account_id}>
                                                <TableCell>{row.account_name}</TableCell>
                                                <TableCell className="text-xs text-muted-foreground">{renderBreakdown(row)}</TableCell>
                                                <TableCell className="text-right">{row.amount_usd.toFixed(2)}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Expenses (USD equivalent)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Account</TableHead>
                                        <TableHead>Original Currency Totals</TableHead>
                                        <TableHead className="text-right">Amount USD</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {expenses.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center py-6 text-muted-foreground">No expense lines.</TableCell>
                                        </TableRow>
                                    ) : (
                                        expenses.map((row) => (
                                            <TableRow key={row.account_id}>
                                                <TableCell>{row.account_name}</TableCell>
                                                <TableCell className="text-xs text-muted-foreground">{renderBreakdown(row)}</TableCell>
                                                <TableCell className="text-right">{row.amount_usd.toFixed(2)}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-1 text-sm">
                            <p>Total Revenue (USD): {totals.revenue_usd.toFixed(2)}</p>
                            <p>Total Expenses (USD): {totals.expenses_usd.toFixed(2)}</p>
                            <p className={totals.net_income_usd >= 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                                Net Income (USD): {totals.net_income_usd.toFixed(2)}
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
