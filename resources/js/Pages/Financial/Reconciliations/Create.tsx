import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface FinancialAccount {
    id: number;
    name: string;
}

interface Props {
    accounts?: FinancialAccount[];
}

export default function Create({ accounts = [] }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        financial_account_id: '',
        statement_date: new Date().toISOString().split('T')[0],
        statement_balance: '',
        book_balance: '',
        status: 'draft',
        notes: '',
        adjustment_amount: '0',
        adjustment_reason: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/reconciliations');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/reconciliations">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Create Bank Reconciliation
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Create Bank Reconciliation" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Reconciliation Information</CardTitle>
                    <CardDescription>
                        Enter the details for the new bank reconciliation
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="financial_account_id">Financial Account *</Label>
                                <Select
                                    value={data.financial_account_id ? String(data.financial_account_id) : undefined}
                                    onValueChange={(value) => setData('financial_account_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select an account" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {accounts.map((account) => (
                                            <SelectItem key={account.id} value={String(account.id)}>
                                                {account.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.financial_account_id && (
                                    <p className="text-sm text-red-600">{errors.financial_account_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="statement_date">Statement Date *</Label>
                                <Input
                                    id="statement_date"
                                    type="date"
                                    value={data.statement_date}
                                    onChange={(e) => setData('statement_date', e.target.value)}
                                    required
                                />
                                {errors.statement_date && (
                                    <p className="text-sm text-red-600">{errors.statement_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="statement_balance">Statement Balance *</Label>
                                <Input
                                    id="statement_balance"
                                    type="number"
                                    step="0.01"
                                    value={data.statement_balance}
                                    onChange={(e) => setData('statement_balance', e.target.value)}
                                    required
                                />
                                {errors.statement_balance && (
                                    <p className="text-sm text-red-600">{errors.statement_balance}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="book_balance">Book Balance *</Label>
                                <Input
                                    id="book_balance"
                                    type="number"
                                    step="0.01"
                                    value={data.book_balance}
                                    onChange={(e) => setData('book_balance', e.target.value)}
                                    required
                                />
                                {errors.book_balance && (
                                    <p className="text-sm text-red-600">{errors.book_balance}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Status *</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) => setData('status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="discrepancy">Discrepancy</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="adjustment_amount">Adjustment Amount</Label>
                                <Input
                                    id="adjustment_amount"
                                    type="number"
                                    step="0.01"
                                    value={data.adjustment_amount}
                                    onChange={(e) => setData('adjustment_amount', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="adjustment_reason">Adjustment Reason</Label>
                                <Input
                                    id="adjustment_reason"
                                    value={data.adjustment_reason}
                                    onChange={(e) => setData('adjustment_reason', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href="/reconciliations">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Reconciliation'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

