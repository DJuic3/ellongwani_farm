import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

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
    financial_account: FinancialAccount;
}

interface Props {
    reconciliations?: PaginatedData<Reconciliation>;
    noFarm?: boolean;
}

export default function Index({ reconciliations, noFarm }: Props) {
    const reconData = reconciliations || { data: [], links: [], from: 0, to: 0, total: 0 };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this reconciliation?')) {
            router.delete(`/reconciliations/${id}`);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            draft: 'bg-gray-100 text-gray-800',
            in_progress: 'bg-yellow-100 text-yellow-800',
            completed: 'bg-green-100 text-green-800',
            discrepancy: 'bg-red-100 text-red-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Bank Reconciliations
                    </h2>
                    <Link href="/reconciliations/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Reconciliation
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Bank Reconciliations" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view reconciliations.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Bank Reconciliations</CardTitle>
                        <CardDescription>
                            Manage bank account reconciliations
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Reconciliation #</TableHead>
                                    <TableHead>Account</TableHead>
                                    <TableHead>Statement Date</TableHead>
                                    <TableHead>Statement Balance</TableHead>
                                    <TableHead>Book Balance</TableHead>
                                    <TableHead>Reconciled Balance</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {reconData.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                            No reconciliations found. Create your first reconciliation to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    reconData.data.map((recon) => (
                                        <TableRow key={recon.id}>
                                            <TableCell className="font-medium">{recon.reconciliation_number}</TableCell>
                                            <TableCell>{recon.financial_account?.name || '-'}</TableCell>
                                            <TableCell>{new Date(recon.statement_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{recon.statement_balance.toLocaleString()}</TableCell>
                                            <TableCell>{recon.book_balance.toLocaleString()}</TableCell>
                                            <TableCell>
                                                {recon.reconciled_balance ? recon.reconciled_balance.toLocaleString() : '-'}
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(recon.status)}`}>
                                                    {recon.status.replace('_', ' ')}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/reconciliations/${recon.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/reconciliations/${recon.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(recon.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-red-600" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>

                        {reconData.links && reconData.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {reconData.from} to {reconData.to} of {reconData.total} records
                                </div>
                                <div className="flex gap-2">
                                    {reconData.links.map((link, index) => (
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
            )}
        </AuthenticatedLayout>
    );
}

