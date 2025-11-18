import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, MapPin, Wifi, WifiOff, Clock } from 'lucide-react';

interface IoTSensor {
    id: number;
    sensor_id: string;
    name: string;
    sensor_type: string;
    location: string;
    api_endpoint: string;
    status: string;
    reading_interval_minutes: number;
    notes: string;
    readings: Array<{ value: number; reading_timestamp: string }>;
}

interface Props {
    sensor: IoTSensor;
}

export default function Show({ sensor }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/sensors">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            IoT Sensor - {sensor.name}
                        </h2>
                    </div>
                    <Link href={`/sensors/${sensor.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`IoT Sensor: ${sensor.name}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>IoT Sensor Details</CardTitle>
                    <CardDescription>Sensor configuration and monitoring</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Sensor ID</p>
                            <p className="text-lg font-semibold">{sensor.sensor_id}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Sensor Name</p>
                            <p className="text-lg">{sensor.name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Sensor Type</p>
                            <p className="text-lg capitalize">
                                {sensor.sensor_type.replace('_', ' ')}
                            </p>
                        </div>
                        {sensor.location && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <MapPin className="h-4 w-4" />
                                    Location
                                </p>
                                <p className="text-lg">{sensor.location}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                {sensor.status === 'active' ? (
                                    <Wifi className="h-4 w-4 text-green-600" />
                                ) : (
                                    <WifiOff className="h-4 w-4 text-gray-400" />
                                )}
                                Status
                            </p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                sensor.status === 'active' 
                                    ? 'bg-green-100 text-green-800'
                                    : sensor.status === 'inactive'
                                    ? 'bg-gray-100 text-gray-800'
                                    : 'bg-yellow-100 text-yellow-800'
                            }`}>
                                {sensor.status}
                            </span>
                        </div>
                        {sensor.reading_interval_minutes && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Clock className="h-4 w-4" />
                                    Reading Interval
                                </p>
                                <p className="text-lg">{sensor.reading_interval_minutes} minutes</p>
                            </div>
                        )}
                        {sensor.api_endpoint && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">API Endpoint</p>
                                <p className="text-lg break-all">{sensor.api_endpoint}</p>
                            </div>
                        )}
                        {sensor.readings && sensor.readings.length > 0 && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Recent Readings</p>
                                <p className="text-lg">
                                    {sensor.readings.length} reading(s) recorded
                                    {sensor.readings[0] && (
                                        <span className="ml-2 text-muted-foreground">
                                            (Latest: {sensor.readings[0].value} at {new Date(sensor.readings[0].reading_timestamp).toLocaleString()})
                                        </span>
                                    )}
                                </p>
                            </div>
                        )}
                        {sensor.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{sensor.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

