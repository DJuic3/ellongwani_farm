import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Calendar, Cloud, Thermometer, Droplets } from 'lucide-react';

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

export default function Show({ weatherRecord }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/weather">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Weather Record
                        </h2>
                    </div>
                    <Link href={`/weather/${weatherRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Weather Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Weather Record Details</CardTitle>
                    <CardDescription>Weather and climate information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Record Date
                            </p>
                            <p className="text-lg">{new Date(weatherRecord.record_date).toLocaleDateString()}</p>
                        </div>
                        {weatherRecord.record_time && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Record Time</p>
                                <p className="text-lg">{new Date(weatherRecord.record_time).toLocaleString()}</p>
                            </div>
                        )}
                        {weatherRecord.temperature && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Thermometer className="h-4 w-4" />
                                    Temperature
                                </p>
                                <p className="text-lg">{weatherRecord.temperature}°C</p>
                            </div>
                        )}
                        {weatherRecord.humidity && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Droplets className="h-4 w-4" />
                                    Humidity
                                </p>
                                <p className="text-lg">{weatherRecord.humidity}%</p>
                            </div>
                        )}
                        {weatherRecord.precipitation && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Precipitation</p>
                                <p className="text-lg">{weatherRecord.precipitation} mm</p>
                            </div>
                        )}
                        {weatherRecord.wind_speed && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Wind Speed</p>
                                <p className="text-lg">{weatherRecord.wind_speed} km/h</p>
                            </div>
                        )}
                        {weatherRecord.wind_direction && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Wind Direction</p>
                                <p className="text-lg">{weatherRecord.wind_direction}</p>
                            </div>
                        )}
                        {weatherRecord.solar_radiation && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Solar Radiation</p>
                                <p className="text-lg">{weatherRecord.solar_radiation} W/m²</p>
                            </div>
                        )}
                        {weatherRecord.pressure && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Pressure</p>
                                <p className="text-lg">{weatherRecord.pressure} hPa</p>
                            </div>
                        )}
                        {weatherRecord.weather_condition && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Cloud className="h-4 w-4" />
                                    Weather Condition
                                </p>
                                <p className="text-lg capitalize">{weatherRecord.weather_condition}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Source</p>
                            <p className="text-lg capitalize">{weatherRecord.source}</p>
                        </div>
                        {weatherRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{weatherRecord.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

