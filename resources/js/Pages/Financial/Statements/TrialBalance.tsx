import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { useState } from 'react';

interface AccountRow {
    account_id: number;
    account_name: string;
    account_type: string;
    debits_usd: number;
    credits_usd: number;
    balance_usd: number;
    currency_breakdown: Array<{
        currency: string;
        debit_amount: number;
        credit_amount: number;
    }>;
}

interface Props {
    noFarm?: boolean;
    asOfDate: string;
    accounts: AccountRow[];
    totals: {
        debits_usd: number;
        credits_usd: number;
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

export default function TrialBalance({ noFarm, asOfDate, accounts, totals, filters = {}, accountTypeOptions = [] }: Props) {
    const [date, setDate] = useState(filters.as_of_date || asOfDate);
    const [search, setSearch] = useState(filters.search || '');
    const [accountType, setAccountType] = useState(filters.account_type || '');
    const difference = totals.debits_usd - totals.credits_usd;

    const apply = () => {
        router.get(
            '/financial-statements/trial-balance',
            {
                as_of_date: date,
                search,
                account_type: accountType,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const reset = () => {
        setDate(asOfDate);
        setSearch('');
        setAccountType('');
        router.get('/financial-statements/trial-balance', { as_of_date: asOfDate }, { preserveState: true, preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={<h2 className="text-xl font-semibold leading-tight text-gray-900">Trial Balance</h2>}
        >
            <Head title="Trial Balance" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                            Please select a farm to view the trial balance.
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Accounts</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">{accounts.length}</CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Debits (USD)</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">{totals.debits_usd.toFixed(2)}</CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Credits (USD)</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">{totals.credits_usd.toFixed(2)}</CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Difference (USD)</CardTitle>
                            </CardHeader>
                            <CardContent className={`text-2xl font-semibold ${Math.abs(difference) <= 0.01 ? 'text-green-600' : 'text-red-600'}`}>
                                {difference.toFixed(2)}
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Filters</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
                            <div className="space-y-2">
                                <Label htmlFor="as_of_date">As of Date</Label>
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

                    <Card>
                        <CardHeader>
                            <CardTitle>Trial Balance (USD equivalent)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Account</TableHead>
                                        <TableHead>Original Currency Totals</TableHead>
                                        <TableHead className="text-right">Debits USD</TableHead>
                                        <TableHead className="text-right">Credits USD</TableHead>
                                        <TableHead className="text-right">Balance USD</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {accounts.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                                No posted journal lines found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        accounts.map((account) => (
                                            <TableRow key={account.account_id}>
                                                <TableCell>{account.account_name}</TableCell>
                                                <TableCell className="text-xs text-muted-foreground">
                                                    {account.currency_breakdown.map((row) => (
                                                        <div key={`${account.account_id}-${row.currency}`}>
                                                            {row.currency}: Dr {row.debit_amount.toFixed(2)} / Cr {row.credit_amount.toFixed(2)}
                                                        </div>
                                                    ))}
                                                </TableCell>
                                                <TableCell className="text-right">{account.debits_usd.toFixed(2)}</TableCell>
                                                <TableCell className="text-right">{account.credits_usd.toFixed(2)}</TableCell>
                                                <TableCell className="text-right">{account.balance_usd.toFixed(2)}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                    <TableRow>
                                        <TableCell colSpan={2} className="font-semibold">Totals</TableCell>
                                        <TableCell className="text-right font-semibold">{totals.debits_usd.toFixed(2)}</TableCell>
                                        <TableCell className="text-right font-semibold">{totals.credits_usd.toFixed(2)}</TableCell>
                                        <TableCell className="text-right font-semibold">
                                            {(totals.debits_usd - totals.credits_usd).toFixed(2)}
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
