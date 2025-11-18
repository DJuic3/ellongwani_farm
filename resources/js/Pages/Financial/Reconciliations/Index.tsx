import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, RefreshCw, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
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

interface Stats {
    total_reconciliations: number;
    completed: number;
    in_progress: number;
    discrepancies: number;
    by_status: Record<string, number>;
}

interface Props {
    reconciliations?: PaginatedData<Reconciliation>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ reconciliations, stats, noFarm }: Props) {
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
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Bank Reconciliations
                        </h2>
                    </div>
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
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view reconciliations.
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
                                    <CardDescription className="text-blue-100">Total Reconciliations</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <RefreshCw className="h-6 w-6" />
                                        {stats.total_reconciliations || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Completed</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <CheckCircle className="h-6 w-6" />
                                        {stats.completed || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-amber-500 via-orange-500 to-yellow-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-amber-100">In Progress</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Clock className="h-6 w-6" />
                                        {stats.in_progress || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-red-500 via-rose-500 to-pink-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-red-100">Discrepancies</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <AlertTriangle className="h-6 w-6" />
                                        {stats.discrepancies || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Bank Reconciliations</CardTitle>
                            <CardDescription>
                                Track bank statement reconciliations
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
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {reconData.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No reconciliations found. Create your first reconciliation to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        reconData.data.map((reconciliation) => (
                                            <TableRow key={reconciliation.id}>
                                                <TableCell className="font-medium">
                                                    {reconciliation.reconciliation_number}
                                                </TableCell>
                                                <TableCell>
                                                    {reconciliation.financial_account?.name || '-'}
                                                </TableCell>
                                                <TableCell>
                                                    {new Date(reconciliation.statement_date).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                    ${reconciliation.statement_balance.toLocaleString()}
                                                </TableCell>
                                                <TableCell>
                                                    ${reconciliation.book_balance.toLocaleString()}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${getStatusColor(reconciliation.status)}`}>
                                                        {reconciliation.status.replace('_', ' ')}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/reconciliations/${reconciliation.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/reconciliations/${reconciliation.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(reconciliation.id)}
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
                                        Showing {reconData.from} to {reconData.to} of {reconData.total} reconciliations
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
                </div>
            )}
        </AuthenticatedLayout>
    );
}
