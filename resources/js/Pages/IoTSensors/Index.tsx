import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Wifi, WifiOff, Activity, Layers } from 'lucide-react';
import { PaginatedData } from '@/types';

interface IoTSensor {
    id: number;
    sensor_id: string;
    name: string;
    sensor_type: string;
    location: string;
    status: string;
    reading_interval_minutes: number;
    last_reading: string;
}

interface Stats {
    total_sensors: number;
    active_sensors: number;
    inactive_sensors: number;
    by_type: Record<string, number>;
}

interface Props {
    sensors?: PaginatedData<IoTSensor>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ sensors, stats, noFarm }: Props) {
    const sensorsData = sensors || { data: [], links: [], from: 0, to: 0, total: 0 };
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this IoT sensor?')) {
            router.delete(`/sensors/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Monitoring & Analytics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            IoT Sensors
                        </h2>
                    </div>
                    <Link href="/sensors/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add IoT Sensor
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="IoT Sensors" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view IoT sensors.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Total Sensors</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Activity className="h-6 w-6" />
                                        {stats.total_sensors || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Active</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Wifi className="h-6 w-6" />
                                        {stats.active_sensors || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-red-500 via-red-600 to-rose-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-red-100">Inactive</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <WifiOff className="h-6 w-6" />
                                        {stats.inactive_sensors || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-purple-500 via-purple-600 to-violet-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-purple-100">Sensor Types</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Layers className="h-6 w-6" />
                                        {Object.keys(stats.by_type || {}).length}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>IoT Sensors</CardTitle>
                            <CardDescription>
                                Manage IoT sensors and monitoring devices
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Sensor ID</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Interval</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {sensorsData.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No IoT sensors found. Create your first sensor to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        sensorsData.data.map((sensor) => (
                                            <TableRow key={sensor.id}>
                                                <TableCell className="font-medium">{sensor.sensor_id}</TableCell>
                                                <TableCell>{sensor.name}</TableCell>
                                                <TableCell>
                                                    <span className="text-sm capitalize">
                                                        {sensor.sensor_type.replace('_', ' ')}
                                                    </span>
                                                </TableCell>
                                                <TableCell>{sensor.location || '-'}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {sensor.status === 'active' ? (
                                                            <Wifi className="h-4 w-4 text-green-600" />
                                                        ) : (
                                                            <WifiOff className="h-4 w-4 text-gray-400" />
                                                        )}
                                                        <Badge variant={
                                                            sensor.status === 'active' 
                                                                ? 'default'
                                                                : sensor.status === 'inactive'
                                                                ? 'secondary'
                                                                : 'destructive'
                                                        }>
                                                            {sensor.status}
                                                        </Badge>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {sensor.reading_interval_minutes ? `${sensor.reading_interval_minutes} min` : '-'}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/sensors/${sensor.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/sensors/${sensor.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(sensor.id)}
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

                            {sensorsData.links && sensorsData.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {sensorsData.from} to {sensorsData.to} of {sensorsData.total} records
                                    </div>
                                    <div className="flex gap-2">
                                        {sensorsData.links.map((link, index) => (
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
