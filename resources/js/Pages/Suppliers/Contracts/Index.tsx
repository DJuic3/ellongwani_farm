import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, FileText, CheckCircle, XCircle, Clock } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Supplier {
    id: number;
    name: string;
}

interface Contract {
    id: number;
    contract_number: string;
    title: string;
    start_date: string;
    end_date?: string;
    status: string;
    contract_type: string;
    total_value?: number;
    currency: string;
    supplier: Supplier;
}

interface Stats {
    total_contracts: number;
    active_contracts: number;
    expired_contracts: number;
    draft_contracts: number;
}

interface Props {
    contracts?: PaginatedData<Contract>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ contracts, stats, noFarm }: Props) {
    const contractData = contracts || { data: [], links: [], from: 0, to: 0, total: 0 };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this contract?')) {
            router.delete(`/contracts/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Suppliers & Procurement</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Supplier Contracts
                        </h2>
                    </div>
                    <Link href="/contracts/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Contract
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Supplier Contracts" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view contracts.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Total Contracts</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <FileText className="h-6 w-6" />
                                        {stats.total_contracts || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Active</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <CheckCircle className="h-6 w-6" />
                                        {stats.active_contracts || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-red-500 via-red-600 to-rose-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-red-100">Expired</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <XCircle className="h-6 w-6" />
                                        {stats.expired_contracts || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-yellow-500 via-amber-500 to-orange-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-yellow-100">Draft</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Clock className="h-6 w-6" />
                                        {stats.draft_contracts || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Contracts</CardTitle>
                            <CardDescription>
                                Manage supplier contracts
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Contract #</TableHead>
                                        <TableHead>Title</TableHead>
                                        <TableHead>Supplier</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Value</TableHead>
                                        <TableHead>Dates</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {contractData.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                                No contracts found. Create your first contract to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        contractData.data.map((contract) => (
                                            <TableRow key={contract.id}>
                                                <TableCell className="font-medium">{contract.contract_number}</TableCell>
                                                <TableCell>{contract.title}</TableCell>
                                                <TableCell>{contract.supplier?.name || '-'}</TableCell>
                                                <TableCell className="capitalize">{contract.contract_type}</TableCell>
                                                <TableCell>
                                                    <Badge variant={
                                                        contract.status === 'active' 
                                                            ? 'default'
                                                            : contract.status === 'expired' || contract.status === 'terminated'
                                                            ? 'destructive'
                                                            : contract.status === 'draft'
                                                            ? 'secondary'
                                                            : 'outline'
                                                    }>
                                                        {contract.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {contract.total_value ? `${contract.currency} ${contract.total_value.toLocaleString()}` : '-'}
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    {new Date(contract.start_date).toLocaleDateString()}
                                                    {contract.end_date && ` - ${new Date(contract.end_date).toLocaleDateString()}`}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/contracts/${contract.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/contracts/${contract.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => handleDelete(contract.id)}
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

                            {contractData.links && contractData.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {contractData.from} to {contractData.to} of {contractData.total} records
                                    </div>
                                    <div className="flex gap-2">
                                        {contractData.links.map((link, index) => (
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
