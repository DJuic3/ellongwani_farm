import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Wifi, WifiOff } from 'lucide-react';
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

interface Props {
    sensors?: PaginatedData<IoTSensor>;
    noFarm?: boolean;
}

export default function Index({ sensors, noFarm }: Props) {
    // Provide default empty paginated data if sensors is undefined
    const sensorsData = sensors || { data: [], links: [], from: 0, to: 0, total: 0 };
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this IoT sensor?')) {
            router.delete(`/sensors/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        IoT Sensors
                    </h2>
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
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view IoT sensors.
                        </p>
                    </CardContent>
                </Card>
            ) : (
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
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        sensor.status === 'active' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : sensor.status === 'inactive'
                                                            ? 'bg-gray-100 text-gray-800'
                                                            : 'bg-red-100 text-red-800'
                                                    }`}>
                                                        {sensor.status}
                                                    </span>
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
            )}
        </AuthenticatedLayout>
    );
}

