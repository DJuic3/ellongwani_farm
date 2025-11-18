import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface WeightRecord {
    id: number;
    weighing_date: string;
    weight: number;
    unit: string;
    weighing_purpose: string;
    animal: { animal_id: string; name: string };
}

interface Props {
    weightRecords: PaginatedData<WeightRecord>;
    noFarm?: boolean;
}

export default function Index({ weightRecords, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this weight record?')) {
            router.delete(`/weight-records/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Weight Records
                    </h2>
                    <Link href="/weight-records/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Weight Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Weight Records" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view weight records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Weight Records</CardTitle>
                        <CardDescription>
                            Track animal weight and growth monitoring
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Animal</TableHead>
                                    <TableHead>Weight</TableHead>
                                    <TableHead>Purpose</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {weightRecords.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                            No weight records found. Create your first weight record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    weightRecords.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.weighing_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.animal?.name || record.animal?.animal_id}</TableCell>
                                            <TableCell>
                                                {record.weight} {record.unit}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">
                                                    {record.weighing_purpose.replace('_', ' ')}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/weight-records/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/weight-records/${record.id}/edit`}>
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

                        {weightRecords.links && weightRecords.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {weightRecords.from} to {weightRecords.to} of {weightRecords.total} records
                                </div>
                                <div className="flex gap-2">
                                    {weightRecords.links.map((link, index) => (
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

