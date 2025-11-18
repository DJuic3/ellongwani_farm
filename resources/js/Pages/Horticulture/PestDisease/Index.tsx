import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface PestDiseaseRecord {
    id: number;
    record_date: string;
    location: string;
    type: string;
    name: string;
    severity: string;
    status: string;
    crop: { name: string } | null;
}

interface Props {
    pestDiseaseRecords: PaginatedData<PestDiseaseRecord>;
    noFarm?: boolean;
}

export default function Index({ pestDiseaseRecords, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this pest/disease record?')) {
            router.delete(`/pest-disease/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Pest & Disease Records
                    </h2>
                    <Link href="/pest-disease/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Pest/Disease Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Pest & Disease Records" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view pest/disease records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Pest & Disease Records</CardTitle>
                        <CardDescription>
                            Track pest and disease monitoring
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Severity</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pestDiseaseRecords.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No pest/disease records found. Create your first record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    pestDiseaseRecords.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.record_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.location}</TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">{record.type}</span>
                                            </TableCell>
                                            <TableCell>{record.name}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    record.severity === 'critical' 
                                                        ? 'bg-red-100 text-red-800'
                                                        : record.severity === 'high'
                                                        ? 'bg-orange-100 text-orange-800'
                                                        : record.severity === 'medium'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-green-100 text-green-800'
                                                }`}>
                                                    {record.severity}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    record.status === 'resolved' 
                                                        ? 'bg-green-100 text-green-800'
                                                        : record.status === 'treated'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {record.status}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/pest-disease/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/pest-disease/${record.id}/edit`}>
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

                        {pestDiseaseRecords.links && pestDiseaseRecords.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {pestDiseaseRecords.from} to {pestDiseaseRecords.to} of {pestDiseaseRecords.total} records
                                </div>
                                <div className="flex gap-2">
                                    {pestDiseaseRecords.links.map((link, index) => (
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
