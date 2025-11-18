import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Package, TrendingUp, DollarSign, Calendar } from 'lucide-react';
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

interface Stats {
    total_records: number;
    total_yield: number;
    recent_records: number;
    avg_yield_per_area: number;
}

interface Props {
    yieldRecords: PaginatedData<YieldRecord>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ yieldRecords, stats, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this yield record?')) {
            router.delete(`/yield-records/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Horticulture</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Yield Records
                        </h2>
                    </div>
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
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view yield records.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-green-100">Total Records</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Package className="h-6 w-6" />
                                        {stats.total_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Total Yield</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <TrendingUp className="h-6 w-6" />
                                        {(stats.total_yield || 0).toLocaleString()}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-purple-100">Avg Yield/Area</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <DollarSign className="h-6 w-6" />
                                        {stats.avg_yield_per_area ? Number(stats.avg_yield_per_area).toFixed(2) : 'N/A'}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-amber-100">Recent (30 days)</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Calendar className="h-6 w-6" />
                                        {stats.recent_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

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
                                                    {record.yield_per_area ? `${Number(record.yield_per_area).toFixed(2)} ${record.yield_unit}/ha` : '-'}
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
                </div>
            )}
        </AuthenticatedLayout>
    );
}
