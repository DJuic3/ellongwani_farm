import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        sensor_id: '',
        name: '',
        sensor_type: 'temperature',
        location: '',
        api_endpoint: '',
        api_key: '',
        status: 'inactive',
        reading_interval_minutes: '60',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/sensors');
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href="/sensors">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Add IoT Sensor
                    </h2>
                </div>
            }
        >
            <Head title="Add IoT Sensor" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>IoT Sensor Information</CardTitle>
                    <CardDescription>
                        Configure a new IoT sensor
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
                                    placeholder="Unique sensor identifier"
                                    required
                                />
                                {errors.sensor_id && (
                                    <p className="text-sm text-red-600">{errors.sensor_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="name">Sensor Name *</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Sensor name"
                                    required
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-600">{errors.name}</p>
                                )}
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
                                    placeholder="Sensor location"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="api_endpoint">API Endpoint</Label>
                                <Input
                                    id="api_endpoint"
                                    type="url"
                                    value={data.api_endpoint}
                                    onChange={(e) => setData('api_endpoint', e.target.value)}
                                    placeholder="https://api.example.com/sensor"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="api_key">API Key</Label>
                                <Input
                                    id="api_key"
                                    type="password"
                                    value={data.api_key}
                                    onChange={(e) => setData('api_key', e.target.value)}
                                    placeholder="API authentication key"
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
                                    placeholder="60"
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Additional notes..."
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href="/sensors">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create IoT Sensor'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

