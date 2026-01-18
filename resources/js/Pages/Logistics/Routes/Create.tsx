import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Vehicle {
    id: number;
    name: string;
    vehicle_number: string;
}

interface Driver {
    id: number;
    first_name: string;
    last_name: string;
    driver_number: string;
}

interface Props {
    vehicles: Vehicle[];
    drivers: Driver[];
}

export default function Create({ vehicles, drivers }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        origin_address: '',
        destination_address: '',
        distance_km: '',
        estimated_time_minutes: '',
        estimated_fuel_cost: '',
        status: 'planned',
        scheduled_date: '',
        vehicle_id: '',
        driver_id: '',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/routes');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/routes">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Logistics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add New Route
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Route" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Route Information</CardTitle>
                        <CardDescription>
                            Enter the details for the new route
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="name">Route Name *</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g., Harare to Bulawayo"
                                        required
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-red-600">{errors.name}</p>
                                    )}
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="origin_address">Origin Address *</Label>
                                    <textarea
                                        id="origin_address"
                                        value={data.origin_address}
                                        onChange={(e) => setData('origin_address', e.target.value)}
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Starting location"
                                        required
                                    />
                                    {errors.origin_address && (
                                        <p className="text-sm text-red-600">{errors.origin_address}</p>
                                    )}
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="destination_address">Destination Address *</Label>
                                    <textarea
                                        id="destination_address"
                                        value={data.destination_address}
                                        onChange={(e) => setData('destination_address', e.target.value)}
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="End location"
                                        required
                                    />
                                    {errors.destination_address && (
                                        <p className="text-sm text-red-600">{errors.destination_address}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="distance_km">Distance (km)</Label>
                                    <Input
                                        id="distance_km"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.distance_km}
                                        onChange={(e) => setData('distance_km', e.target.value)}
                                        placeholder="0.00"
                                    />
                                    {errors.distance_km && (
                                        <p className="text-sm text-red-600">{errors.distance_km}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="estimated_time_minutes">Estimated Time (minutes)</Label>
                                    <Input
                                        id="estimated_time_minutes"
                                        type="number"
                                        min="0"
                                        value={data.estimated_time_minutes}
                                        onChange={(e) => setData('estimated_time_minutes', e.target.value)}
                                        placeholder="0"
                                    />
                                    {errors.estimated_time_minutes && (
                                        <p className="text-sm text-red-600">{errors.estimated_time_minutes}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="estimated_fuel_cost">Estimated Fuel Cost</Label>
                                    <Input
                                        id="estimated_fuel_cost"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.estimated_fuel_cost}
                                        onChange={(e) => setData('estimated_fuel_cost', e.target.value)}
                                        placeholder="0.00"
                                    />
                                    {errors.estimated_fuel_cost && (
                                        <p className="text-sm text-red-600">{errors.estimated_fuel_cost}</p>
                                    )}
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
                                            <SelectItem value="planned">Planned</SelectItem>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="completed">Completed</SelectItem>
                                            <SelectItem value="cancelled">Cancelled</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.status && (
                                        <p className="text-sm text-red-600">{errors.status}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="scheduled_date">Scheduled Date</Label>
                                    <Input
                                        id="scheduled_date"
                                        type="date"
                                        value={data.scheduled_date}
                                        onChange={(e) => setData('scheduled_date', e.target.value)}
                                    />
                                    {errors.scheduled_date && (
                                        <p className="text-sm text-red-600">{errors.scheduled_date}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="vehicle_id">Vehicle</Label>
                                    <Select
                                        value={data.vehicle_id}
                                        onValueChange={(value) => setData('vehicle_id', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select vehicle" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {vehicles.map((vehicle) => (
                                                <SelectItem key={vehicle.id} value={vehicle.id.toString()}>
                                                    {vehicle.vehicle_number} - {vehicle.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="driver_id">Driver</Label>
                                    <Select
                                        value={data.driver_id}
                                        onValueChange={(value) => setData('driver_id', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select driver" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {drivers.map((driver) => (
                                                <SelectItem key={driver.id} value={driver.id.toString()}>
                                                    {driver.driver_number} - {driver.first_name} {driver.last_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <textarea
                                        id="notes"
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Additional notes..."
                                    />
                                    {errors.notes && (
                                        <p className="text-sm text-red-600">{errors.notes}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href="/routes">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Creating...' : 'Create Route'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

