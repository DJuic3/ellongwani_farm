import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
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
    source?: string | null;
    wind_speed?: number | null;
    pressure?: number | null;
    notes?: string | null;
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
    const weatherData: PaginatedData<WeatherRecord> =
        weatherRecords || {
            data: [],
            current_page: 1,
            first_page_url: '',
            from: 0,
            last_page: 1,
            last_page_url: '',
            links: [],
            next_page_url: null,
            path: '',
            per_page: 15,
            prev_page_url: null,
            to: 0,
            total: 0,
        };
    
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

    const getForecastGradient = (condition: string) => {
        const cond = condition.toLowerCase();
        if (cond.includes('sun') || cond === 'clear') return 'from-amber-400 via-orange-500 to-rose-500';
        if (cond.includes('cloud')) return 'from-slate-500 via-slate-600 to-slate-700';
        if (cond.includes('rain')) return 'from-blue-500 via-indigo-500 to-purple-500';
        if (cond.includes('storm')) return 'from-gray-600 via-gray-700 to-black';
        return 'from-emerald-500 to-teal-500';
    };

    const formatForecastDate = (value: string) => {
        return new Date(value).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    };

    const formatForecastTime = (value: string) => {
        return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatRecordDate = (value: string) => {
        return new Date(value).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const formatRecordTime = (value?: string | null) => {
        if (!value) return '—';
        const date = new Date(value);
        if (!Number.isNaN(date.getTime())) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        return value;
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex flex-col gap-1">
                    <p className="text-xs uppercase tracking-wide text-gray-500">Climate Intelligence</p>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Weather Records
                    </h2>
                </div>
            }
        >
            <Head title="Weather Records" />

            {noFarm ? (
                <div className="px-4 py-12 sm:px-6 lg:px-8">
                    <Card className="border-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 text-white shadow-xl">
                        <CardContent className="py-12 text-center space-y-4">
                            <p className="text-sm uppercase tracking-[0.3em] text-white/70">No Farm Selected</p>
                            <h3 className="text-2xl font-semibold">Choose a farm to unlock localized forecasts.</h3>
                            <p className="text-white/70 max-w-xl mx-auto">
                                Weather insights are tied to each farm's coordinates. Assign yourself to a farm from the profile
                                screen, then return to see live data, forecasts, and auto-synced records.
                            </p>
                            <Link href="/profile" className="inline-flex justify-center">
                                <Button variant="secondary">Go to Profile</Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Midlands Weather Focus</h3>
                            <p className="text-sm text-muted-foreground">
                                Forecast snapshots auto-sync into Weather Records every morning.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <Button variant="ghost" onClick={handleRefreshWeather} className="gap-2">
                                <RefreshCw className="h-4 w-4" />
                                Refresh Data
                            </Button>
                            <Link href="/weather/create">
                                <Button>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Manual Record
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Midlands Weather Dashboard */}
                    {midlandsWeather && (
                        <div className="space-y-4">
                            <Card className="border-0 bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-600 text-white shadow-2xl">
                                <CardContent className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20">
                                            {getWeatherIcon(midlandsWeather.weather_condition)}
                                        </div>
                                        <div>
                                            <p className="text-xs uppercase tracking-[0.2em] text-white/70">Current Weather</p>
                                            <h3 className="text-4xl font-semibold">
                                                {midlandsWeather.temperature}°C
                                            </h3>
                                            <p className="text-white/80 capitalize">
                                                {midlandsWeather.weather_description}
                                            </p>
                                            <p className="text-sm text-white/70">
                                                Feels like {midlandsWeather.feels_like}°C • {midlandsWeather.location} {midlandsWeather.country && `(${midlandsWeather.country})`}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2 text-sm text-white/80 md:text-right">
                                        <span>Updated {new Date(midlandsWeather.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        <span>Visibility {midlandsWeather.visibility ?? '—'} km</span>
                                        <span>Cloud Cover {midlandsWeather.clouds ?? '—'}%</span>
                                        <div className="flex gap-4 text-white/80 md:justify-end">
                                            {midlandsWeather.sunrise && (
                                                <span className="flex items-center gap-1">
                                                    <Sun className="h-4 w-4" />
                                                    {midlandsWeather.sunrise}
                                                </span>
                                            )}
                                            {midlandsWeather.sunset && (
                                                <span className="flex items-center gap-1">
                                                    <Moon className="h-4 w-4" />
                                                    {midlandsWeather.sunset}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                                <Card className="border-0 bg-gradient-to-br from-cyan-500 via-sky-500 to-blue-500 text-white">
                                    <CardHeader className="pb-1">
                                        <CardTitle className="text-xs font-medium uppercase tracking-wide text-white/80">
                                            Humidity
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-3xl font-bold">{midlandsWeather.humidity}%</p>
                                        <p className="text-xs text-white/70">Moisture in air</p>
                                    </CardContent>
                                </Card>
                                <Card className="border-0 bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
                                    <CardHeader className="pb-1">
                                        <CardTitle className="text-xs font-medium uppercase tracking-wide text-white/80">
                                            Pressure
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-3xl font-bold">{midlandsWeather.pressure} hPa</p>
                                        <p className="text-xs text-white/70">Atmospheric pressure</p>
                                    </CardContent>
                                </Card>
                                <Card className="border-0 bg-gradient-to-br from-violet-500 to-purple-600 text-white">
                                    <CardHeader className="pb-1">
                                        <CardTitle className="text-xs font-medium uppercase tracking-wide text-white/80">
                                            Wind Speed
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-3xl font-bold">{midlandsWeather.wind_speed} km/h</p>
                                        <p className="text-xs text-white/70">Direction {midlandsWeather.wind_direction_cardinal ?? '—'}</p>
                                    </CardContent>
                                </Card>
                                <Card className="border-0 bg-gradient-to-br from-amber-500 to-orange-600 text-white">
                                    <CardHeader className="pb-1">
                                        <CardTitle className="text-xs font-medium uppercase tracking-wide text-white/80">
                                            Feels Like
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-3xl font-bold">{midlandsWeather.feels_like}°C</p>
                                        <p className="text-xs text-white/70">Perceived temperature</p>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    )}

                    {/* Forecast Section */}
                    {midlandsForecast && midlandsForecast.length > 0 && (
                        <Card>
                            <CardHeader>
                                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                    <div>
                                        <CardTitle>Next Forecast Windows</CardTitle>
                                        <CardDescription>
                                            3-hour blocks for today are logged automatically into Weather Records.
                                        </CardDescription>
                                    </div>
                                    <Badge variant="secondary" className="w-fit">
                                        Auto-ingested daily at 04:00
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
                                    {midlandsForecast.map((forecast, index) => (
                                        <div
                                            key={`${forecast.datetime}-${index}`}
                                            className={`rounded-2xl p-4 text-white shadow-lg bg-gradient-to-br ${getForecastGradient(forecast.weather_condition)}`}
                                        >
                                            <div className="flex items-center justify-between text-xs uppercase tracking-wide text-white/80">
                                                <span>{formatForecastDate(forecast.datetime)}</span>
                                                <span>{formatForecastTime(forecast.datetime)}</span>
                                            </div>
                                            <div className="mt-3 flex items-center gap-3">
                                                <div className="text-white">
                                                    {getWeatherIcon(forecast.weather_condition)}
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-semibold">{forecast.temperature}°C</p>
                                                    <p className="text-xs text-white/80 capitalize">{forecast.weather_description}</p>
                                                </div>
                                            </div>
                                            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-white/80">
                                                <div>
                                                    <p className="text-white font-semibold">{forecast.humidity}%</p>
                                                    <p>Humidity</p>
                                                </div>
                                                <div>
                                                    <p className="text-white font-semibold">{forecast.wind_speed} km/h</p>
                                                    <p>Wind</p>
                                                </div>
                                                <div>
                                                    <p className="text-white font-semibold">{forecast.pressure ?? '—'} hPa</p>
                                                    <p>Pressure</p>
                                                </div>
                                                <div>
                                                    <p className="text-white font-semibold">
                                                        {forecast.precipitation > 0 ? `${forecast.precipitation} mm` : '—'}
                                                    </p>
                                                    <p>Rain</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Weather Records Table */}
                    <Card className="w-full">
                        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                            <div>
                                <CardTitle>Weather Records</CardTitle>
                                <CardDescription>
                                    Every forecast window for today is pushed here at 04:00 and labeled as “Auto Forecast”.
                                </CardDescription>
                            </div>
                            <Badge variant="outline" className="w-fit">
                                {weatherData.total || 0} entries tracked
                            </Badge>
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
                                        <TableHead>Source</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {weatherData.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                                                No weather records found. Manual or forecast entries will appear here.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        weatherData.data.map((record) => (
                                            <TableRow key={record.id}>
                                                <TableCell>{formatRecordDate(record.record_date)}</TableCell>
                                                <TableCell>{formatRecordTime(record.record_time)}</TableCell>
                                                <TableCell>{record.temperature ? `${record.temperature}°C` : '—'}</TableCell>
                                                <TableCell>{record.humidity ? `${record.humidity}%` : '—'}</TableCell>
                                                <TableCell>{record.precipitation ? `${record.precipitation}mm` : '—'}</TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm capitalize">
                                                            {record.weather_condition || '—'}
                                                        </span>
                                                        {record.notes && (
                                                            <span className="text-xs text-muted-foreground">
                                                                {record.notes}
                                                            </span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={record.source === 'forecast' ? 'secondary' : 'outline'}
                                                        className={record.source === 'forecast' ? 'bg-indigo-100 text-indigo-700' : ''}
                                                    >
                                                        {record.source === 'forecast' ? 'Auto Forecast' : 'Manual'}
                                                    </Badge>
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
                                <div className="mt-4 flex items-center justify-between">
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

