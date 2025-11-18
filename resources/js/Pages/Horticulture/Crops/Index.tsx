import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Sprout, Activity, MapPin, TrendingUp } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Crop {
    id: number;
    name: string;
    variety: string;
    location: string;
    area: number;
    area_unit: string;
    status: string;
}

interface Stats {
    total_crops: number;
    by_status: Record<string, number>;
    total_area: number;
    active_crops: number;
}

interface Props {
    crops: PaginatedData<Crop>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ crops, stats, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this crop?')) {
            router.delete(`/crops/${id}`);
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
                            Crops
                        </h2>
                    </div>
                    <Link href="/crops/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Crop
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Crops" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view crops.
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
                                    <CardDescription className="text-green-100">Total Crops</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Sprout className="h-6 w-6" />
                                        {stats.total_crops || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Active Crops</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Activity className="h-6 w-6" />
                                        {stats.active_crops || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-purple-100">Total Area</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <MapPin className="h-6 w-6" />
                                        {(stats.total_area || 0).toFixed(1)}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-purple-100">
                                    hectares
                                </CardContent>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-amber-100">Status Types</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <TrendingUp className="h-6 w-6" />
                                        {Object.keys(stats.by_status || {}).length}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-amber-100">
                                    {Object.entries(stats.by_status || {}).slice(0, 3).map(([status, count]) => (
                                        <div key={status} className="capitalize">{status}: {count}</div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Crop Management</CardTitle>
                            <CardDescription>
                                Manage your crops and track their growth
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Variety</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Area</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {crops.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                                No crops found. Create your first crop to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        crops.data.map((crop) => (
                                            <TableRow key={crop.id}>
                                                <TableCell className="font-medium">{crop.name}</TableCell>
                                                <TableCell>{crop.variety || '-'}</TableCell>
                                                <TableCell>{crop.location}</TableCell>
                                                <TableCell>
                                                    {crop.area ? `${crop.area} ${crop.area_unit}` : '-'}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        crop.status === 'growing' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : crop.status === 'harvested'
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {crop.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/crops/${crop.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/crops/${crop.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(crop.id)}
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

                            {crops.links && crops.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {crops.from} to {crops.to} of {crops.total} crops
                                    </div>
                                    <div className="flex gap-2">
                                        {crops.links.map((link, index) => (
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
