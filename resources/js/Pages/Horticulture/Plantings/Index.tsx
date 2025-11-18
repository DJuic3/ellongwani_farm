import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Planting {
    id: number;
    planting_date: string;
    expected_harvest_date: string;
    actual_harvest_date: string;
    seed_variety: string;
    crop: { name: string; variety: string };
}

interface Props {
    plantings: PaginatedData<Planting>;
    noFarm?: boolean;
}

export default function Index({ plantings, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this planting record?')) {
            router.delete(`/plantings/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Planting Records
                    </h2>
                    <Link href="/plantings/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Planting Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Planting Records" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view planting records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Crop Planting Records</CardTitle>
                        <CardDescription>
                            Track planting and harvest dates
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Planting Date</TableHead>
                                    <TableHead>Crop</TableHead>
                                    <TableHead>Expected Harvest</TableHead>
                                    <TableHead>Actual Harvest</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {plantings.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                            No planting records found. Create your first planting record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    plantings.data.map((planting) => (
                                        <TableRow key={planting.id}>
                                            <TableCell>{new Date(planting.planting_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{planting.crop?.name || '-'}</TableCell>
                                            <TableCell>
                                                {planting.expected_harvest_date 
                                                    ? new Date(planting.expected_harvest_date).toLocaleDateString()
                                                    : '-'}
                                            </TableCell>
                                            <TableCell>
                                                {planting.actual_harvest_date 
                                                    ? new Date(planting.actual_harvest_date).toLocaleDateString()
                                                    : '-'}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/plantings/${planting.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/plantings/${planting.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => handleDelete(planting.id)}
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

                        {plantings.links && plantings.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {plantings.from} to {plantings.to} of {plantings.total} records
                                </div>
                                <div className="flex gap-2">
                                    {plantings.links.map((link, index) => (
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

