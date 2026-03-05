import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, Trash2 } from 'lucide-react';

interface Account {
    id: number;
    account_name: string;
    currency: string;
    account_type: string;
}

interface Currency {
    code: string;
    name: string;
    rate_to_usd: number;
}

interface JournalLine {
    financial_account_id: string;
    line_description: string;
    debit_amount: string;
    credit_amount: string;
    currency: string;
}

interface Props {
    accounts: Account[];
    currencies: Currency[];
}

export default function Create({ accounts, currencies }: Props) {
    const { data, setData, post, processing, errors } = useForm<{
        entry_date: string;
        reference_number: string;
        description: string;
        status: 'draft' | 'posted';
        lines: JournalLine[];
    }>({
        entry_date: new Date().toISOString().split('T')[0],
        reference_number: '',
        description: '',
        status: 'posted',
        lines: [
            { financial_account_id: '', line_description: '', debit_amount: '', credit_amount: '', currency: 'USD' },
            { financial_account_id: '', line_description: '', debit_amount: '', credit_amount: '', currency: 'USD' },
        ],
    });

    const rateMap = Object.fromEntries(currencies.map((currency) => [currency.code.toUpperCase(), Number(currency.rate_to_usd)]));
    rateMap.USD = rateMap.USD || 1;

    const updateLine = (index: number, field: keyof JournalLine, value: string) => {
        const nextLines = [...data.lines];
        nextLines[index] = { ...nextLines[index], [field]: value };
        setData('lines', nextLines);
    };

    const addLine = () => {
        setData('lines', [
            ...data.lines,
            { financial_account_id: '', line_description: '', debit_amount: '', credit_amount: '', currency: 'USD' },
        ]);
    };

    const removeLine = (index: number) => {
        if (data.lines.length <= 2) return;
        setData('lines', data.lines.filter((_, i) => i !== index));
    };

    const toUsd = (amount: number, currency: string) => {
        const rate = Number(rateMap[(currency || 'USD').toUpperCase()] || 1);
        const safeRate = rate > 0 ? rate : 1;
        return amount / safeRate;
    };

    const totals = data.lines.reduce(
        (acc, line) => {
            const debit = Number(line.debit_amount || 0);
            const credit = Number(line.credit_amount || 0);
            acc.debitUsd += toUsd(debit, line.currency);
            acc.creditUsd += toUsd(credit, line.currency);
            return acc;
        },
        { debitUsd: 0, creditUsd: 0 },
    );

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/journal-entries');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">Create Journal Entry</h2>
                    </div>
                    <Link href="/journal-entries">
                        <Button type="button" variant="outline">Back to Entries</Button>
                    </Link>
                </div>
            }
        >
            <Head title="Create Journal Entry" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Entry Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="entry_date">Entry Date</Label>
                                    <Input
                                        id="entry_date"
                                        type="date"
                                        value={data.entry_date}
                                        onChange={(e) => setData('entry_date', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="reference_number">Reference</Label>
                                    <Input
                                        id="reference_number"
                                        value={data.reference_number}
                                        onChange={(e) => setData('reference_number', e.target.value)}
                                        placeholder="JV-0001"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select value={data.status} onValueChange={(value: 'draft' | 'posted') => setData('status', value)}>
                                        <SelectTrigger id="status">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="posted">Posted</SelectItem>
                                            <SelectItem value="draft">Draft</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2 md:col-span-2 lg:col-span-1">
                                    <Label htmlFor="description">Description</Label>
                                    <Input
                                        id="description"
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder="Monthly sales posting"
                                        required
                                    />
                                </div>
                            </div>

                            <CardDescription>
                                Enter lines in the original transaction currency. The system balances using USD equivalents from currency rates.
                            </CardDescription>

                            <div className="space-y-4">
                                {data.lines.map((line, index) => (
                                    <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-lg border p-3">
                                        <div className="md:col-span-3 space-y-1">
                                            <Label>Account</Label>
                                            <Select
                                                value={line.financial_account_id}
                                                onValueChange={(value) => updateLine(index, 'financial_account_id', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select account" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {accounts.map((account) => (
                                                        <SelectItem key={account.id} value={String(account.id)}>
                                                            {account.account_name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="md:col-span-2 space-y-1">
                                            <Label>Currency</Label>
                                            <Select
                                                value={line.currency}
                                                onValueChange={(value) => updateLine(index, 'currency', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {currencies.map((currency) => (
                                                        <SelectItem key={currency.code} value={currency.code}>
                                                            {currency.code}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="md:col-span-2 space-y-1">
                                            <Label>Debit</Label>
                                            <Input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={line.debit_amount}
                                                onChange={(e) => updateLine(index, 'debit_amount', e.target.value)}
                                            />
                                        </div>
                                        <div className="md:col-span-2 space-y-1">
                                            <Label>Credit</Label>
                                            <Input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={line.credit_amount}
                                                onChange={(e) => updateLine(index, 'credit_amount', e.target.value)}
                                            />
                                        </div>
                                        <div className="md:col-span-2 space-y-1">
                                            <Label>Line Description</Label>
                                            <Input
                                                value={line.line_description}
                                                onChange={(e) => updateLine(index, 'line_description', e.target.value)}
                                                placeholder="Optional"
                                            />
                                        </div>
                                        <div className="md:col-span-1 flex items-end">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeLine(index)}
                                                disabled={data.lines.length <= 2}
                                            >
                                                <Trash2 className="h-4 w-4 text-red-600" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <Button type="button" variant="outline" onClick={addLine}>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Line
                            </Button>

                            <div className="rounded-lg border p-4 text-sm space-y-1">
                                <p>Total Debits (USD): {totals.debitUsd.toFixed(2)}</p>
                                <p>Total Credits (USD): {totals.creditUsd.toFixed(2)}</p>
                                <p className={Math.abs(totals.debitUsd - totals.creditUsd) <= 0.01 ? 'text-green-600' : 'text-red-600'}>
                                    Difference (USD): {(totals.debitUsd - totals.creditUsd).toFixed(2)}
                                </p>
                            </div>

                            {errors.lines && <p className="text-sm text-red-600">{errors.lines}</p>}

                            <div className="flex justify-end gap-3">
                                <Link href="/journal-entries">
                                    <Button type="button" variant="outline">Cancel</Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving...' : 'Save Journal Entry'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
