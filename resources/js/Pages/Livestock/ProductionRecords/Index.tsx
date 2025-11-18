import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface ProductionRecord {
    id: number;
    record_date: string;
    production_type: string;
    quantity: number;
    unit: string;
    quality_grade: string;
    animal: { animal_id: string; name: string };
}

interface Props {
    productionRecords: PaginatedData<ProductionRecord>;
    noFarm?: boolean;
}

export default function Index({ productionRecords, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this production record?')) {
            router.delete(`/production-records/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Production Records
                    </h2>
                    <Link href="/production-records/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Production Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Production Records" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view production records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Production Records</CardTitle>
                        <CardDescription>
                            Track milk, egg, meat, and other production
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Animal</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead>Quality</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {productionRecords.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No production records found. Create your first production record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    productionRecords.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.record_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.animal?.name || record.animal?.animal_id}</TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">{record.production_type}</span>
                                            </TableCell>
                                            <TableCell>
                                                {record.quantity} {record.unit}
                                            </TableCell>
                                            <TableCell>
                                                {record.quality_grade && (
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        record.quality_grade === 'excellent' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : record.quality_grade === 'good'
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {record.quality_grade}
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/production-records/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/production-records/${record.id}/edit`}>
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

                        {productionRecords.links && productionRecords.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {productionRecords.from} to {productionRecords.to} of {productionRecords.total} records
                                </div>
                                <div className="flex gap-2">
                                    {productionRecords.links.map((link, index) => (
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

