import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Droplets, Activity, TrendingUp, Calendar } from 'lucide-react';
import { PaginatedData } from '@/types';

interface SoilRecord {
    id: number;
    record_date: string;
    location: string;
    ph_level: number;
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    crop: { name: string } | null;
}

interface Stats {
    total_records: number;
    recent_records: number;
    avg_ph: number;
    avg_organic_matter: number;
}

interface Props {
    soilRecords: PaginatedData<SoilRecord>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ soilRecords, stats, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this soil health record?')) {
            router.delete(`/soil-health/${id}`);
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
                            Soil Health Records
                        </h2>
                    </div>
                    <Link href="/soil-health/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Soil Health Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Soil Health Records" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view soil health records.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-amber-100">Total Records</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Droplets className="h-6 w-6" />
                                        {stats.total_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Recent (30 days)</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Calendar className="h-6 w-6" />
                                        {stats.recent_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-purple-100">Average pH</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Activity className="h-6 w-6" />
                                        {stats.avg_ph ? Number(stats.avg_ph).toFixed(1) : 'N/A'}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Avg Organic Matter</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <TrendingUp className="h-6 w-6" />
                                        {stats.avg_organic_matter ? Number(stats.avg_organic_matter).toFixed(1) : 'N/A'}%
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Soil Health Records</CardTitle>
                            <CardDescription>
                                Track soil health and nutrient management
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Crop</TableHead>
                                        <TableHead>pH</TableHead>
                                        <TableHead>N-P-K</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {soilRecords.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                                No soil health records found. Create your first record to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        soilRecords.data.map((record) => (
                                            <TableRow key={record.id}>
                                                <TableCell>{new Date(record.record_date).toLocaleDateString()}</TableCell>
                                                <TableCell>{record.location}</TableCell>
                                                <TableCell>{record.crop?.name || '-'}</TableCell>
                                                <TableCell>{record.ph_level || '-'}</TableCell>
                                                <TableCell>
                                                    {record.nitrogen || '-'} - {record.phosphorus || '-'} - {record.potassium || '-'}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/soil-health/${record.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/soil-health/${record.id}/edit`}>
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

                            {soilRecords.links && soilRecords.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {soilRecords.from} to {soilRecords.to} of {soilRecords.total} records
                                    </div>
                                    <div className="flex gap-2">
                                        {soilRecords.links.map((link, index) => (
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
