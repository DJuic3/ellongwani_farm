import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface WeatherRecord {
    id: number;
    record_date: string;
    record_time: string;
    temperature: number;
    humidity: number;
    precipitation: number;
    wind_speed: number;
    wind_direction: string;
    solar_radiation: number;
    pressure: number;
    weather_condition: string;
    source: string;
    notes: string;
}

interface Props {
    weatherRecord: WeatherRecord;
}

export default function Edit({ weatherRecord }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        record_date: weatherRecord.record_date,
        record_time: weatherRecord.record_time || '',
        temperature: weatherRecord.temperature?.toString() || '',
        humidity: weatherRecord.humidity?.toString() || '',
        precipitation: weatherRecord.precipitation?.toString() || '',
        wind_speed: weatherRecord.wind_speed?.toString() || '',
        wind_direction: weatherRecord.wind_direction || '',
        solar_radiation: weatherRecord.solar_radiation?.toString() || '',
        pressure: weatherRecord.pressure?.toString() || '',
        weather_condition: weatherRecord.weather_condition || '',
        source: weatherRecord.source || 'manual',
        notes: weatherRecord.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/weather/${weatherRecord.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/weather/${weatherRecord.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Weather Record
                    </h2>
                </div>
            }
        >
            <Head title="Edit Weather Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Weather Record Information</CardTitle>
                    <CardDescription>
                        Update the weather record details
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="record_date">Record Date *</Label>
                                <Input
                                    id="record_date"
                                    type="date"
                                    value={data.record_date}
                                    onChange={(e) => setData('record_date', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="record_time">Record Time</Label>
                                <Input
                                    id="record_time"
                                    type="datetime-local"
                                    value={data.record_time}
                                    onChange={(e) => setData('record_time', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="temperature">Temperature (°C)</Label>
                                <Input
                                    id="temperature"
                                    type="number"
                                    step="0.1"
                                    value={data.temperature}
                                    onChange={(e) => setData('temperature', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="humidity">Humidity (%)</Label>
                                <Input
                                    id="humidity"
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="100"
                                    value={data.humidity}
                                    onChange={(e) => setData('humidity', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="precipitation">Precipitation (mm)</Label>
                                <Input
                                    id="precipitation"
                                    type="number"
                                    step="0.1"
                                    value={data.precipitation}
                                    onChange={(e) => setData('precipitation', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="wind_speed">Wind Speed (km/h)</Label>
                                <Input
                                    id="wind_speed"
                                    type="number"
                                    step="0.1"
                                    value={data.wind_speed}
                                    onChange={(e) => setData('wind_speed', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="wind_direction">Wind Direction</Label>
                                <Input
                                    id="wind_direction"
                                    value={data.wind_direction}
                                    onChange={(e) => setData('wind_direction', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="solar_radiation">Solar Radiation (W/m²)</Label>
                                <Input
                                    id="solar_radiation"
                                    type="number"
                                    step="0.1"
                                    value={data.solar_radiation}
                                    onChange={(e) => setData('solar_radiation', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="pressure">Pressure (hPa)</Label>
                                <Input
                                    id="pressure"
                                    type="number"
                                    step="0.1"
                                    value={data.pressure}
                                    onChange={(e) => setData('pressure', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="weather_condition">Weather Condition</Label>
                                <Select
                                    value={data.weather_condition}
                                    onValueChange={(value) => setData('weather_condition', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select condition" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="sunny">Sunny</SelectItem>
                                        <SelectItem value="cloudy">Cloudy</SelectItem>
                                        <SelectItem value="rainy">Rainy</SelectItem>
                                        <SelectItem value="stormy">Stormy</SelectItem>
                                        <SelectItem value="foggy">Foggy</SelectItem>
                                        <SelectItem value="windy">Windy</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="source">Source</Label>
                                <Select
                                    value={data.source}
                                    onValueChange={(value) => setData('source', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="manual">Manual</SelectItem>
                                        <SelectItem value="api">API</SelectItem>
                                        <SelectItem value="sensor">Sensor</SelectItem>
                                    </SelectContent>
                                </Select>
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
                            <Link href={`/weather/${weatherRecord.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Weather Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

