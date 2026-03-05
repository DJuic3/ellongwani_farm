import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { useState } from 'react';

interface BalanceRow {
    account_id: number;
    account_name: string;
    balance_usd: number;
}

interface Props {
    noFarm?: boolean;
    asOfDate: string;
    assets: BalanceRow[];
    liabilities: BalanceRow[];
    equity: BalanceRow[];
    totals: {
        assets_usd: number;
        liabilities_usd: number;
        equity_usd: number;
    };
    filters?: {
        as_of_date?: string;
        search?: string;
        account_type?: string;
    };
    accountTypeOptions?: Array<{
        value: string;
        label: string;
    }>;
}

export default function BalanceSheet({
    noFarm,
    asOfDate,
    assets,
    liabilities,
    equity,
    totals,
    filters = {},
    accountTypeOptions = [],
}: Props) {
    const [date, setDate] = useState(filters.as_of_date || asOfDate);
    const [search, setSearch] = useState(filters.search || '');
    const [accountType, setAccountType] = useState(filters.account_type || '');
    const liabilitiesAndEquity = totals.liabilities_usd + totals.equity_usd;
    const balanceDifference = totals.assets_usd - liabilitiesAndEquity;

    const apply = () => {
        router.get(
            '/financial-statements/balance-sheet',
            { as_of_date: date, search, account_type: accountType },
            { preserveState: true, preserveScroll: true },
        );
    };

    const reset = () => {
        setDate(asOfDate);
        setSearch('');
        setAccountType('');
        router.get('/financial-statements/balance-sheet', { as_of_date: asOfDate }, { preserveState: true, preserveScroll: true });
    };

    const renderSection = (title: string, rows: BalanceRow[], total: number) => (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Account</TableHead>
                            <TableHead className="text-right">USD</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={2} className="text-center py-6 text-muted-foreground">No balances.</TableCell>
                            </TableRow>
                        ) : (
                            rows.map((row) => (
                                <TableRow key={row.account_id}>
                                    <TableCell>{row.account_name}</TableCell>
                                    <TableCell className="text-right">{row.balance_usd.toFixed(2)}</TableCell>
                                </TableRow>
                            ))
                        )}
                        <TableRow>
                            <TableCell className="font-semibold">Total {title}</TableCell>
                            <TableCell className="text-right font-semibold">{total.toFixed(2)}</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );

    return (
        <AuthenticatedLayout
            fullWidth
            header={<h2 className="text-xl font-semibold leading-tight text-gray-900">Balance Sheet</h2>}
        >
            <Head title="Balance Sheet" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                            Please select a farm to view the balance sheet.
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Filters</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
                            <div className="space-y-2">
                                <Label htmlFor="as_of_date">Date</Label>
                                <Input id="as_of_date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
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

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">
                                {totals.assets_usd.toFixed(2)} USD
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Total Liabilities</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">
                                {totals.liabilities_usd.toFixed(2)} USD
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Total Equity</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">
                                {totals.equity_usd.toFixed(2)} USD
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Balance Difference</CardTitle>
                            </CardHeader>
                            <CardContent className={`text-2xl font-semibold ${Math.abs(balanceDifference) <= 0.01 ? 'text-green-600' : 'text-red-600'}`}>
                                {balanceDifference.toFixed(2)} USD
                            </CardContent>
                        </Card>
                    </div>

                    {renderSection('Assets', assets, totals.assets_usd)}
                    {renderSection('Liabilities', liabilities, totals.liabilities_usd)}
                    {renderSection('Equity', equity, totals.equity_usd)}

                    <Card>
                        <CardHeader>
                            <CardTitle>Balance Check</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm">
                            <p>Assets: {totals.assets_usd.toFixed(2)} USD</p>
                            <p>Liabilities + Equity: {liabilitiesAndEquity.toFixed(2)} USD</p>
                            <p className={Math.abs(totals.assets_usd - (totals.liabilities_usd + totals.equity_usd)) <= 0.01 ? 'text-green-600' : 'text-red-600'}>
                                Difference: {balanceDifference.toFixed(2)} USD
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
