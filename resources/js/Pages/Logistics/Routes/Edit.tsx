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

interface Route {
    id: number;
    name: string;
    origin_address: string;
    destination_address: string;
    distance_km: number;
    estimated_time_minutes: number;
    estimated_fuel_cost: number;
    status: string;
    scheduled_date: string;
    actual_date: string;
    vehicle_id: number;
    driver_id: number;
    notes: string;
}

interface Props {
    route: Route;
    vehicles: Vehicle[];
    drivers: Driver[];
}

export default function Edit({ route, vehicles, drivers }: Props) {
    const formatDateForInput = (dateString: string | undefined): string => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';
        return date.toISOString().split('T')[0];
    };

    const { data, setData, put, processing, errors } = useForm({
        name: route.name || '',
        origin_address: route.origin_address || '',
        destination_address: route.destination_address || '',
        distance_km: route.distance_km?.toString() || '',
        estimated_time_minutes: route.estimated_time_minutes?.toString() || '',
        estimated_fuel_cost: route.estimated_fuel_cost?.toString() || '',
        status: route.status || 'planned',
        scheduled_date: formatDateForInput(route.scheduled_date),
        actual_date: formatDateForInput(route.actual_date),
        vehicle_id: route.vehicle_id?.toString() || '',
        driver_id: route.driver_id?.toString() || '',
        notes: route.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/routes/${route.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/routes/${route.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Route: {route.name}
                    </h2>
                </div>
            }
        >
            <Head title={`Edit Route: ${route.name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Edit Route Information</CardTitle>
                            <CardDescription>
                                Update the route details
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="name">Route Name *</Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="origin_address">Origin Address *</Label>
                                        <textarea
                                            id="origin_address"
                                            value={data.origin_address}
                                            onChange={(e) => setData('origin_address', e.target.value)}
                                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="destination_address">Destination Address *</Label>
                                        <textarea
                                            id="destination_address"
                                            value={data.destination_address}
                                            onChange={(e) => setData('destination_address', e.target.value)}
                                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="distance_km">Distance (km)</Label>
                                        <Input
                                            id="distance_km"
                                            type="number"
                                            step="0.01"
                                            value={data.distance_km}
                                            onChange={(e) => setData('distance_km', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="estimated_time_minutes">Estimated Time (minutes)</Label>
                                        <Input
                                            id="estimated_time_minutes"
                                            type="number"
                                            value={data.estimated_time_minutes}
                                            onChange={(e) => setData('estimated_time_minutes', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="estimated_fuel_cost">Estimated Fuel Cost</Label>
                                        <Input
                                            id="estimated_fuel_cost"
                                            type="number"
                                            step="0.01"
                                            value={data.estimated_fuel_cost}
                                            onChange={(e) => setData('estimated_fuel_cost', e.target.value)}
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
                                                <SelectItem value="planned">Planned</SelectItem>
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="completed">Completed</SelectItem>
                                                <SelectItem value="cancelled">Cancelled</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="scheduled_date">Scheduled Date</Label>
                                        <Input
                                            id="scheduled_date"
                                            type="date"
                                            value={data.scheduled_date}
                                            onChange={(e) => setData('scheduled_date', e.target.value)}
                                        />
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
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4">
                                    <Link href={`/routes/${route.id}`}>
                                        <Button type="button" variant="outline">
                                            Cancel
                                        </Button>
                                    </Link>
                                    <Button type="submit" disabled={processing}>
                                        {processing ? 'Updating...' : 'Update Route'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

