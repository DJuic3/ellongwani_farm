import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';

interface FinancialAccount {
    id: number;
    name: string;
}

interface Reconciliation {
    id: number;
    reconciliation_number: string;
    statement_date: string;
    statement_balance: number;
    book_balance: number;
    reconciled_balance?: number;
    status: string;
    notes?: string;
    adjustment_amount: number;
    adjustment_reason?: string;
    reconciled_at?: string;
    financial_account: FinancialAccount;
    reconciledBy?: { name: string };
}

interface Props {
    reconciliation: Reconciliation;
}

export default function Show({ reconciliation }: Props) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this reconciliation?')) {
            router.delete(`/reconciliations/${reconciliation.id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/reconciliations">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Reconciliation #{reconciliation.reconciliation_number}
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/reconciliations/${reconciliation.id}/edit`}>
                            <Button>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Button>
                        </Link>
                        <Button variant="destructive" onClick={handleDelete}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Reconciliation: ${reconciliation.reconciliation_number}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Reconciliation Details</CardTitle>
                    <CardDescription>Bank reconciliation information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Financial Account</p>
                            <p className="text-lg font-semibold">{reconciliation.financial_account?.name || '-'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Statement Date</p>
                            <p className="text-lg">{new Date(reconciliation.statement_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Statement Balance</p>
                            <p className="text-lg">{reconciliation.statement_balance.toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Book Balance</p>
                            <p className="text-lg">{reconciliation.book_balance.toLocaleString()}</p>
                        </div>
                        {reconciliation.reconciled_balance && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Reconciled Balance</p>
                                <p className="text-lg font-semibold">{reconciliation.reconciled_balance.toLocaleString()}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <p className="text-lg capitalize">{reconciliation.status.replace('_', ' ')}</p>
                        </div>
                        {reconciliation.adjustment_amount !== 0 && (
                            <>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Adjustment Amount</p>
                                    <p className="text-lg">{reconciliation.adjustment_amount.toLocaleString()}</p>
                                </div>
                                {reconciliation.adjustment_reason && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Adjustment Reason</p>
                                        <p className="text-lg">{reconciliation.adjustment_reason}</p>
                                    </div>
                                )}
                            </>
                        )}
                        {reconciliation.reconciled_at && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Reconciled At</p>
                                <p className="text-lg">{new Date(reconciliation.reconciled_at).toLocaleString()}</p>
                            </div>
                        )}
                        {reconciliation.reconciledBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Reconciled By</p>
                                <p className="text-lg">{reconciliation.reconciledBy.name}</p>
                            </div>
                        )}
                    </div>

                    {reconciliation.notes && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                            <p className="text-base">{reconciliation.notes}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

