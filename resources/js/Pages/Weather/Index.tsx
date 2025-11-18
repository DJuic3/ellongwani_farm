import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Thermometer, Droplets, Wind, Gauge, Cloud, Sun, Moon, RefreshCw } from 'lucide-react';
import { PaginatedData } from '@/types';

interface WeatherRecord {
    id: number;
    record_date: string;
    record_time: string;
    temperature: number;
    humidity: number;
    precipitation: number;
    weather_condition: string;
    source: string;
}

interface MidlandsWeather {
    temperature: number;
    feels_like: number;
    humidity: number;
    pressure: number;
    wind_speed: number;
    wind_direction?: number;
    wind_direction_cardinal?: string;
    weather_condition: string;
    weather_description: string;
    visibility?: number;
    clouds?: number;
    sunrise?: string;
    sunset?: string;
    location: string;
    country?: string;
    updated_at: string;
}

interface ForecastItem {
    datetime: string;
    temperature: number;
    feels_like: number;
    humidity: number;
    pressure: number;
    wind_speed: number;
    weather_condition: string;
    weather_description: string;
    precipitation: number;
    clouds?: number;
}

interface Props {
    weatherRecords?: PaginatedData<WeatherRecord>;
    midlandsWeather?: MidlandsWeather | null;
    midlandsForecast?: ForecastItem[] | null;
    noFarm?: boolean;
}

export default function Index({ weatherRecords, midlandsWeather, midlandsForecast, noFarm }: Props) {
    // Provide default empty paginated data if weatherRecords is undefined
    const weatherData = weatherRecords || { data: [], links: [], from: 0, to: 0, total: 0 };
    
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this weather record?')) {
            router.delete(`/weather/${id}`);
        }
    };

    const handleRefreshWeather = () => {
        router.reload({ only: ['midlandsWeather', 'midlandsForecast'] });
    };

    const getWeatherIcon = (condition: string) => {
        const cond = condition.toLowerCase();
        if (cond.includes('sun') || cond === 'clear') return <Sun className="h-8 w-8 text-yellow-500" />;
        if (cond.includes('cloud')) return <Cloud className="h-8 w-8 text-gray-500" />;
        if (cond.includes('rain')) return <Droplets className="h-8 w-8 text-blue-500" />;
        if (cond.includes('storm')) return <Cloud className="h-8 w-8 text-gray-700" />;
        return <Cloud className="h-8 w-8 text-gray-400" />;
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Weather Records
                    </h2>
                    <Link href="/weather/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Weather Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Weather Records" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view weather records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-6">
                    {/* Midlands Weather Dashboard */}
                    {midlandsWeather && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Card>
                                <CardHeader className="pb-3">
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-sm font-medium">Current Weather</CardTitle>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={handleRefreshWeather}
                                            className="h-6 w-6"
                                            title="Refresh"
                                        >
                                            <RefreshCw className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <CardDescription className="text-xs">
                                        {midlandsWeather.location} {midlandsWeather.country && `(${midlandsWeather.country})`}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-4">
                                        <div className="flex-shrink-0">
                                            {getWeatherIcon(midlandsWeather.weather_condition)}
                                        </div>
                                        <div>
                                            <div className="text-3xl font-bold">
                                                {midlandsWeather.temperature}°C
                                            </div>
                                            <div className="text-sm text-muted-foreground capitalize">
                                                {midlandsWeather.weather_description}
                                            </div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                Feels like {midlandsWeather.feels_like}°C
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                                        <Droplets className="h-4 w-4" />
                                        Humidity & Pressure
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div>
                                            <div className="text-2xl font-semibold">{midlandsWeather.humidity}%</div>
                                            <div className="text-xs text-muted-foreground">Humidity</div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-semibold">{midlandsWeather.pressure} hPa</div>
                                            <div className="text-xs text-muted-foreground">Pressure</div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                                        <Wind className="h-4 w-4" />
                                        Wind Conditions
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div>
                                            <div className="text-2xl font-semibold">{midlandsWeather.wind_speed} km/h</div>
                                            <div className="text-xs text-muted-foreground">Wind Speed</div>
                                        </div>
                                        {midlandsWeather.wind_direction_cardinal && (
                                            <div>
                                                <div className="text-2xl font-semibold">{midlandsWeather.wind_direction_cardinal}</div>
                                                <div className="text-xs text-muted-foreground">Direction</div>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                                        <Gauge className="h-4 w-4" />
                                        Additional Info
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {midlandsWeather.visibility && (
                                            <div>
                                                <div className="text-2xl font-semibold">{midlandsWeather.visibility} km</div>
                                                <div className="text-xs text-muted-foreground">Visibility</div>
                                            </div>
                                        )}
                                        {midlandsWeather.clouds !== null && midlandsWeather.clouds !== undefined && (
                                            <div>
                                                <div className="text-2xl font-semibold">{midlandsWeather.clouds}%</div>
                                                <div className="text-xs text-muted-foreground">Cloud Cover</div>
                                            </div>
                                        )}
                                        {midlandsWeather.sunrise && midlandsWeather.sunset && (
                                            <div className="flex gap-4 text-xs">
                                                <div>
                                                    <Sun className="h-3 w-3 inline mr-1" />
                                                    {midlandsWeather.sunrise}
                                                </div>
                                                <div>
                                                    <Moon className="h-3 w-3 inline mr-1" />
                                                    {midlandsWeather.sunset}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Forecast Section */}
                    {midlandsForecast && midlandsForecast.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Weather Forecast</CardTitle>
                                <CardDescription>Next 5 forecast periods</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                    {midlandsForecast.map((forecast, index) => (
                                        <div key={index} className="border rounded-lg p-3">
                                            <div className="text-xs text-muted-foreground mb-2">
                                                {new Date(forecast.datetime).toLocaleDateString()}
                                            </div>
                                            <div className="text-xs text-muted-foreground mb-2">
                                                {new Date(forecast.datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                            <div className="flex items-center gap-2 mb-2">
                                                {getWeatherIcon(forecast.weather_condition)}
                                                <div>
                                                    <div className="text-lg font-semibold">{forecast.temperature}°C</div>
                                                    <div className="text-xs text-muted-foreground capitalize">
                                                        {forecast.weather_description}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-xs space-y-1">
                                                <div>Humidity: {forecast.humidity}%</div>
                                                <div>Wind: {forecast.wind_speed} km/h</div>
                                                {forecast.precipitation > 0 && (
                                                    <div>Rain: {forecast.precipitation}mm</div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Weather Records Table */}
                    <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Weather Records</CardTitle>
                        <CardDescription>
                            Track weather and climate data
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Time</TableHead>
                                    <TableHead>Temperature</TableHead>
                                    <TableHead>Humidity</TableHead>
                                    <TableHead>Precipitation</TableHead>
                                    <TableHead>Condition</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {weatherData.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No weather records found. Create your first record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    weatherData.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.record_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.record_time ? new Date(record.record_time).toLocaleTimeString() : '-'}</TableCell>
                                            <TableCell>{record.temperature ? `${record.temperature}°C` : '-'}</TableCell>
                                            <TableCell>{record.humidity ? `${record.humidity}%` : '-'}</TableCell>
                                            <TableCell>{record.precipitation ? `${record.precipitation}mm` : '-'}</TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">
                                                    {record.weather_condition || '-'}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/weather/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/weather/${record.id}/edit`}>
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

                        {weatherData.links && weatherData.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {weatherData.from} to {weatherData.to} of {weatherData.total} records
                                </div>
                                <div className="flex gap-2">
                                    {weatherData.links.map((link, index) => (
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

