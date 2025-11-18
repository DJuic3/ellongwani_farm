import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Bug, Activity, AlertTriangle, Calendar } from 'lucide-react';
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

interface Stats {
    total_records: number;
    by_type: Record<string, number>;
    by_status: Record<string, number>;
    recent_records: number;
}

interface Props {
    pestDiseaseRecords: PaginatedData<PestDiseaseRecord>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ pestDiseaseRecords, stats, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this pest/disease record?')) {
            router.delete(`/pest-disease/${id}`);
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
                            Pest & Disease Records
                        </h2>
                    </div>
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
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view pest/disease records.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-red-500 via-rose-500 to-pink-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-red-100">Total Records</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Bug className="h-6 w-6" />
                                        {stats.total_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-orange-100">Types</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Activity className="h-6 w-6" />
                                        {Object.keys(stats.by_type || {}).length}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-orange-100">
                                    {Object.entries(stats.by_type || {}).slice(0, 3).map(([type, count]) => (
                                        <div key={type} className="capitalize">{type}: {count}</div>
                                    ))}
                                </CardContent>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-purple-100">Status Types</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <AlertTriangle className="h-6 w-6" />
                                        {Object.keys(stats.by_status || {}).length}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-purple-100">
                                    {Object.entries(stats.by_status || {}).slice(0, 3).map(([status, count]) => (
                                        <div key={status} className="capitalize">{status}: {count}</div>
                                    ))}
                                </CardContent>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Recent (30 days)</CardDescription>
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
                </div>
            )}
        </AuthenticatedLayout>
    );
}
