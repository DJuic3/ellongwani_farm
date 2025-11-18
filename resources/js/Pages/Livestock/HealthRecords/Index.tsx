import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface HealthRecord {
    id: number;
    record_date: string;
    health_status: string;
    condition: string;
    animal: { animal_id: string; name: string };
    cost: number;
    cost_currency: string;
}

interface Props {
    healthRecords: PaginatedData<HealthRecord>;
    noFarm?: boolean;
}

export default function Index({ healthRecords, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this health record?')) {
            router.delete(`/health-records/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Health Records
                    </h2>
                    <Link href="/health-records/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Health Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Health Records" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view health records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Animal Health Records</CardTitle>
                        <CardDescription>
                            Track and manage animal health and medical history
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Animal</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Condition</TableHead>
                                    <TableHead>Cost</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {healthRecords.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No health records found. Create your first health record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    healthRecords.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.record_date).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                {record.animal?.name || record.animal?.animal_id || '-'}
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    record.health_status === 'healthy' 
                                                        ? 'bg-green-100 text-green-800'
                                                        : record.health_status === 'sick'
                                                        ? 'bg-red-100 text-red-800'
                                                        : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {record.health_status}
                                                </span>
                                            </TableCell>
                                            <TableCell>{record.condition || '-'}</TableCell>
                                            <TableCell>
                                                {record.cost ? `${record.cost_currency} ${record.cost.toLocaleString()}` : '-'}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/health-records/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/health-records/${record.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => handleDelete(record.id)}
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

                        {healthRecords.links && healthRecords.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {healthRecords.from} to {healthRecords.to} of {healthRecords.total} records
                                </div>
                                <div className="flex gap-2">
                                    {healthRecords.links.map((link, index) => (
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

