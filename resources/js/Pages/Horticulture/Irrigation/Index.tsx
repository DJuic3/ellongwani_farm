import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface IrrigationRecord {
    id: number;
    irrigation_date: string;
    location: string;
    irrigation_method: string;
    water_amount: number;
    water_unit: string;
    irrigation_status: string;
    crop: { name: string } | null;
}

interface Props {
    irrigationRecords: PaginatedData<IrrigationRecord>;
    noFarm?: boolean;
}

export default function Index({ irrigationRecords, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this irrigation record?')) {
            router.delete(`/irrigation/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Irrigation Records
                    </h2>
                    <Link href="/irrigation/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Irrigation Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Irrigation Records" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view irrigation records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Irrigation Records</CardTitle>
                        <CardDescription>
                            Track irrigation scheduling and water usage
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead>Crop</TableHead>
                                    <TableHead>Method</TableHead>
                                    <TableHead>Water Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {irrigationRecords.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No irrigation records found. Create your first record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    irrigationRecords.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.irrigation_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.location}</TableCell>
                                            <TableCell>{record.crop?.name || '-'}</TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">
                                                    {record.irrigation_method.replace('_', ' ')}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {record.water_amount} {record.water_unit}
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    record.irrigation_status === 'completed' 
                                                        ? 'bg-green-100 text-green-800'
                                                        : record.irrigation_status === 'scheduled'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {record.irrigation_status}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/irrigation/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/irrigation/${record.id}/edit`}>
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

                        {irrigationRecords.links && irrigationRecords.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {irrigationRecords.from} to {irrigationRecords.to} of {irrigationRecords.total} records
                                </div>
                                <div className="flex gap-2">
                                    {irrigationRecords.links.map((link, index) => (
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
