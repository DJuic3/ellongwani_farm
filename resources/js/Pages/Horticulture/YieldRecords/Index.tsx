import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface YieldRecord {
    id: number;
    harvest_date: string;
    yield_quantity: number;
    yield_unit: string;
    area_harvested: number;
    yield_per_area: number;
    quality_grade: string;
    market_price: number;
    currency: string;
    crop: { name: string };
}

interface Props {
    yieldRecords: PaginatedData<YieldRecord>;
    noFarm?: boolean;
}

export default function Index({ yieldRecords, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this yield record?')) {
            router.delete(`/yield-records/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Yield Records
                    </h2>
                    <Link href="/yield-records/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Yield Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Yield Records" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view yield records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Yield Records</CardTitle>
                        <CardDescription>
                            Track yield and harvest forecasting
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Harvest Date</TableHead>
                                    <TableHead>Crop</TableHead>
                                    <TableHead>Yield</TableHead>
                                    <TableHead>Area</TableHead>
                                    <TableHead>Yield/Area</TableHead>
                                    <TableHead>Market Price</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {yieldRecords.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No yield records found. Create your first yield record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    yieldRecords.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.harvest_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.crop?.name || '-'}</TableCell>
                                            <TableCell>
                                                {record.yield_quantity} {record.yield_unit}
                                            </TableCell>
                                            <TableCell>
                                                {record.area_harvested ? `${record.area_harvested} ha` : '-'}
                                            </TableCell>
                                            <TableCell>
                                                {record.yield_per_area ? `${record.yield_per_area.toFixed(2)} ${record.yield_unit}/ha` : '-'}
                                            </TableCell>
                                            <TableCell>
                                                {record.market_price ? `${record.currency} ${record.market_price.toLocaleString()}` : '-'}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/yield-records/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/yield-records/${record.id}/edit`}>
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

                        {yieldRecords.links && yieldRecords.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {yieldRecords.from} to {yieldRecords.to} of {yieldRecords.total} records
                                </div>
                                <div className="flex gap-2">
                                    {yieldRecords.links.map((link, index) => (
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

