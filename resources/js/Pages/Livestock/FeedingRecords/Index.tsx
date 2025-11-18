import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface FeedingRecord {
    id: number;
    feeding_date: string;
    feed_type: string;
    quantity: number;
    unit: string;
    animal: { animal_id: string; name: string } | null;
    feeding_group: string;
}

interface Props {
    feedingRecords: PaginatedData<FeedingRecord>;
    noFarm?: boolean;
}

export default function Index({ feedingRecords, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this feeding record?')) {
            router.delete(`/feeding-records/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Feeding Records
                    </h2>
                    <Link href="/feeding-records/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Feeding Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Feeding Records" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view feeding records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Animal Feeding Records</CardTitle>
                        <CardDescription>
                            Track feeding schedules and nutrition plans
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Animal/Group</TableHead>
                                    <TableHead>Feed Type</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {feedingRecords.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                            No feeding records found. Create your first feeding record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    feedingRecords.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.feeding_date).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                {record.animal ? (record.animal.name || record.animal.animal_id) : record.feeding_group || '-'}
                                            </TableCell>
                                            <TableCell>{record.feed_type}</TableCell>
                                            <TableCell>{record.quantity} {record.unit}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/feeding-records/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/feeding-records/${record.id}/edit`}>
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

                        {feedingRecords.links && feedingRecords.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {feedingRecords.from} to {feedingRecords.to} of {feedingRecords.total} records
                                </div>
                                <div className="flex gap-2">
                                    {feedingRecords.links.map((link, index) => (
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

