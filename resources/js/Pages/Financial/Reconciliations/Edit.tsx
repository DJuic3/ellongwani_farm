import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface FinancialAccount {
    id: number;
    name: string;
}

interface Reconciliation {
    id: number;
    financial_account_id: number;
    statement_date: string;
    statement_balance: number;
    book_balance: number;
    status: string;
    notes?: string;
    adjustment_amount: number;
    adjustment_reason?: string;
}

interface Props {
    reconciliation: Reconciliation;
    accounts?: FinancialAccount[];
}

export default function Edit({ reconciliation, accounts = [] }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        financial_account_id: String(reconciliation.financial_account_id),
        statement_date: reconciliation.statement_date,
        statement_balance: String(reconciliation.statement_balance),
        book_balance: String(reconciliation.book_balance),
        status: reconciliation.status,
        notes: reconciliation.notes || '',
        adjustment_amount: String(reconciliation.adjustment_amount),
        adjustment_reason: reconciliation.adjustment_reason || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/reconciliations/${reconciliation.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/reconciliations/${reconciliation.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Bank Reconciliation
                    </h2>
                </div>
            }
        >
            <Head title="Edit Bank Reconciliation" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Reconciliation Information</CardTitle>
                    <CardDescription>
                        Update the details for this reconciliation
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="financial_account_id">Financial Account *</Label>
                                <Select
                                    value={data.financial_account_id}
                                    onValueChange={(value) => setData('financial_account_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {accounts.map((account) => (
                                            <SelectItem key={account.id} value={String(account.id)}>
                                                {account.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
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
                            <Link href={`/reconciliations/${reconciliation.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Reconciliation'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

