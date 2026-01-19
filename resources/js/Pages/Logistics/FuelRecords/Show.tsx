import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { ArrowLeft, Edit, Droplet, Calendar, Truck, DollarSign, Gauge, MapPin, User, Trash2 } from 'lucide-react';

interface Vehicle {
    id: number;
    name: string;
    vehicle_number: string;
}

interface User {
    id: number;
    name: string;
    email: string;
}

interface FuelRecord {
    id: number;
    refuel_date: string;
    refuel_time?: string;
    fuel_station?: string;
    quantity: number;
    unit: string;
    price_per_unit: number;
    total_cost: number;
    currency: string;
    odometer_reading: number;
    receipt_number?: string;
    notes?: string;
    vehicle?: Vehicle;
    recordedBy?: User;
}

interface Props {
    fuelRecord: FuelRecord;
}

export default function Show({ fuelRecord }: Props) {
    const formatDate = (date: string | null | undefined) => {
        if (!date) return '—';
        return new Date(date).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    };

    const formatTime = (time: string | null | undefined) => {
        if (!time) return '—';
        return new Date(time).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this fuel record?')) {
            router.delete(`/fuel-records/${fuelRecord.id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => router.visit('/fuel-records')}
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <div>
                            <p className="text-xs uppercase tracking-wide text-gray-500">Logistics</p>
                            <h2 className="text-xl font-semibold leading-tight text-gray-900">
                                Fuel Record Details
                            </h2>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button 
                            variant="outline"
                            onClick={() => router.visit(`/fuel-records/${fuelRecord.id}/edit`)}
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                        <Button 
                            variant="destructive"
                            onClick={handleDelete}
                        >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Fuel Record: ${formatDate(fuelRecord.refuel_date)}`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Hero Card */}
                <Card className="border-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white shadow-xl">
                    <CardContent className="flex flex-col gap-4 p-6">
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20">
                                <Droplet className="h-10 w-10" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm uppercase tracking-wide text-white/80">Fuel Record</p>
                                <h3 className="text-3xl font-semibold">{formatDate(fuelRecord.refuel_date)}</h3>
                                {fuelRecord.vehicle && (
                                    <p className="text-sm text-white/80 mt-1">
                                        {fuelRecord.vehicle.name} ({fuelRecord.vehicle.vehicle_number})
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 text-sm">
                            <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                                {fuelRecord.quantity} {fuelRecord.unit}
                            </Badge>
                            <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                                {fuelRecord.currency} {fuelRecord.total_cost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Stats */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Quantity</CardDescription>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Droplet className="h-5 w-5 text-blue-600" />
                                {fuelRecord.quantity} {fuelRecord.unit}
                            </CardTitle>
                        </CardHeader>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Price per Unit</CardDescription>
                            <CardTitle className="text-xl flex items-center gap-2 text-emerald-600">
                                <DollarSign className="h-5 w-5" />
                                {fuelRecord.currency} {fuelRecord.price_per_unit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </CardTitle>
                        </CardHeader>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Total Cost</CardDescription>
                            <CardTitle className="text-xl flex items-center gap-2 text-purple-600">
                                <DollarSign className="h-5 w-5" />
                                {fuelRecord.currency} {fuelRecord.total_cost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </CardTitle>
                        </CardHeader>
                    </Card>

                    {fuelRecord.odometer_reading && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardDescription>Odometer Reading</CardDescription>
                                <CardTitle className="text-xl flex items-center gap-2 text-indigo-600">
                                    <Gauge className="h-5 w-5" />
                                    {fuelRecord.odometer_reading.toLocaleString()} km
                                </CardTitle>
                            </CardHeader>
                        </Card>
                    )}
                </div>

                {/* Details */}
                <div className="grid gap-4 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Refueling Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Refuel Date</p>
                                <p className="text-base font-semibold">{formatDate(fuelRecord.refuel_date)}</p>
                            </div>
                            {fuelRecord.refuel_time && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Refuel Time</p>
                                    <p className="text-base">{formatTime(fuelRecord.refuel_time)}</p>
                                </div>
                            )}
                            {fuelRecord.fuel_station && (
                                <div className="flex items-start gap-3">
                                    <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Fuel Station</p>
                                        <p className="text-base">{fuelRecord.fuel_station}</p>
                                    </div>
                                </div>
                            )}
                            {fuelRecord.receipt_number && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Receipt Number</p>
                                    <p className="text-base font-mono">{fuelRecord.receipt_number}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Truck className="h-5 w-5" />
                                Vehicle & Record Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {fuelRecord.vehicle && (
                                <div className="flex items-start gap-3">
                                    <Truck className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Vehicle</p>
                                        <p className="text-base font-semibold">
                                            {fuelRecord.vehicle.name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {fuelRecord.vehicle.vehicle_number}
                                        </p>
                                    </div>
                                </div>
                            )}
                            {fuelRecord.recordedBy && (
                                <div className="flex items-start gap-3">
                                    <User className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Recorded By</p>
                                        <p className="text-base">{fuelRecord.recordedBy.name}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {fuelRecord.recordedBy.email}
                                        </p>
                                    </div>
                                </div>
                            )}
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Currency</p>
                                <p className="text-base font-semibold">{fuelRecord.currency}</p>
                            </div>
                            {fuelRecord.odometer_reading && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Odometer Reading</p>
                                    <p className="text-base">{fuelRecord.odometer_reading.toLocaleString()} km</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Notes */}
                {fuelRecord.notes && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Notes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-gray-700 whitespace-pre-wrap">{fuelRecord.notes}</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
