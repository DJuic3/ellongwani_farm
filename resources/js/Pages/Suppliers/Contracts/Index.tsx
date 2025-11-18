import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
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

interface Props {
    contracts?: PaginatedData<Contract>;
    noFarm?: boolean;
}

export default function Index({ contracts, noFarm }: Props) {
    const contractData = contracts || { data: [], links: [], from: 0, to: 0, total: 0 };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this contract?')) {
            router.delete(`/contracts/${id}`);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            draft: 'bg-gray-100 text-gray-800',
            active: 'bg-green-100 text-green-800',
            expired: 'bg-red-100 text-red-800',
            terminated: 'bg-red-100 text-red-800',
            renewed: 'bg-blue-100 text-blue-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Supplier Contracts
                    </h2>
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
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view contracts.
                        </p>
                    </CardContent>
                </Card>
            ) : (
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
                                                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(contract.status)}`}>
                                                    {contract.status}
                                                </span>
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
            )}
        </AuthenticatedLayout>
    );
}

