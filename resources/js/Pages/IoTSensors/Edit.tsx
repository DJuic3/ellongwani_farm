import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface IoTSensor {
    id: number;
    sensor_id: string;
    name: string;
    sensor_type: string;
    location: string;
    api_endpoint: string;
    api_key: string;
    status: string;
    reading_interval_minutes: number;
    notes: string;
}

interface Props {
    sensor: IoTSensor;
}

export default function Edit({ sensor }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        sensor_id: sensor.sensor_id,
        name: sensor.name,
        sensor_type: sensor.sensor_type,
        location: sensor.location || '',
        api_endpoint: sensor.api_endpoint || '',
        api_key: sensor.api_key || '',
        status: sensor.status,
        reading_interval_minutes: sensor.reading_interval_minutes?.toString() || '60',
        notes: sensor.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/sensors/${sensor.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/sensors/${sensor.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit IoT Sensor
                    </h2>
                </div>
            }
        >
            <Head title="Edit IoT Sensor" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>IoT Sensor Information</CardTitle>
                    <CardDescription>
                        Update the sensor configuration
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="sensor_id">Sensor ID *</Label>
                                <Input
                                    id="sensor_id"
                                    value={data.sensor_id}
                                    onChange={(e) => setData('sensor_id', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="name">Sensor Name *</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="sensor_type">Sensor Type *</Label>
                                <Select
                                    value={data.sensor_type}
                                    onValueChange={(value) => setData('sensor_type', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="temperature">Temperature</SelectItem>
                                        <SelectItem value="humidity">Humidity</SelectItem>
                                        <SelectItem value="soil_moisture">Soil Moisture</SelectItem>
                                        <SelectItem value="water_level">Water Level</SelectItem>
                                        <SelectItem value="ph">pH</SelectItem>
                                        <SelectItem value="light">Light</SelectItem>
                                        <SelectItem value="motion">Motion</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="location">Location</Label>
                                <Input
                                    id="location"
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="api_endpoint">API Endpoint</Label>
                                <Input
                                    id="api_endpoint"
                                    type="url"
                                    value={data.api_endpoint}
                                    onChange={(e) => setData('api_endpoint', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="api_key">API Key</Label>
                                <Input
                                    id="api_key"
                                    type="password"
                                    value={data.api_key}
                                    onChange={(e) => setData('api_key', e.target.value)}
                                    placeholder="Leave blank to keep current"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Status *</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) => setData('status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                        <SelectItem value="maintenance">Maintenance</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="reading_interval_minutes">Reading Interval (minutes)</Label>
                                <Input
                                    id="reading_interval_minutes"
                                    type="number"
                                    min="1"
                                    value={data.reading_interval_minutes}
                                    onChange={(e) => setData('reading_interval_minutes', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href={`/sensors/${sensor.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update IoT Sensor'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

