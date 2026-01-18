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
    type: string;
    make: string;
    model: string;
    year: number;
    vin: string;
    license_plate: string;
    registration_expiry: string;
    insurance_policy_number: string;
    insurance_expiry: string;
    fuel_type: string;
    fuel_capacity: number;
    load_capacity: number;
    load_capacity_unit: string;
    odometer_reading: number;
    status: string;
    notes: string;
}

interface Props {
    vehicle: Vehicle;
}

export default function Edit({ vehicle }: Props) {
    const formatDateForInput = (dateString: string | undefined): string => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';
        return date.toISOString().split('T')[0];
    };

    const { data, setData, put, processing, errors } = useForm({
        name: vehicle.name || '',
        type: vehicle.type || 'truck',
        make: vehicle.make || '',
        model: vehicle.model || '',
        year: vehicle.year?.toString() || '',
        vin: vehicle.vin || '',
        license_plate: vehicle.license_plate || '',
        registration_expiry: formatDateForInput(vehicle.registration_expiry),
        insurance_policy_number: vehicle.insurance_policy_number || '',
        insurance_expiry: formatDateForInput(vehicle.insurance_expiry),
        fuel_type: vehicle.fuel_type || 'diesel',
        fuel_capacity: vehicle.fuel_capacity?.toString() || '',
        load_capacity: vehicle.load_capacity?.toString() || '',
        load_capacity_unit: vehicle.load_capacity_unit || 'kg',
        odometer_reading: vehicle.odometer_reading?.toString() || '0',
        status: vehicle.status || 'active',
        notes: vehicle.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/vehicles/${vehicle.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/vehicles/${vehicle.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Vehicle: {vehicle.name}
                    </h2>
                </div>
            }
        >
            <Head title={`Edit Vehicle: ${vehicle.name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Edit Vehicle Information</CardTitle>
                            <CardDescription>
                                Update the details for {vehicle.name}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="name">Vehicle Name *</Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            placeholder="e.g., Delivery Truck 1"
                                            required
                                        />
                                        {errors.name && (
                                            <p className="text-sm text-red-600">{errors.name}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="type">Vehicle Type *</Label>
                                        <Select
                                            value={data.type}
                                            onValueChange={(value) => setData('type', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="truck">Truck</SelectItem>
                                                <SelectItem value="van">Van</SelectItem>
                                                <SelectItem value="trailer">Trailer</SelectItem>
                                                <SelectItem value="tractor">Tractor</SelectItem>
                                                <SelectItem value="car">Car</SelectItem>
                                                <SelectItem value="motorcycle">Motorcycle</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.type && (
                                            <p className="text-sm text-red-600">{errors.type}</p>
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
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="maintenance">Maintenance</SelectItem>
                                                <SelectItem value="retired">Retired</SelectItem>
                                                <SelectItem value="sold">Sold</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.status && (
                                            <p className="text-sm text-red-600">{errors.status}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="make">Make</Label>
                                        <Input
                                            id="make"
                                            value={data.make}
                                            onChange={(e) => setData('make', e.target.value)}
                                            placeholder="e.g., Toyota"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="model">Model</Label>
                                        <Input
                                            id="model"
                                            value={data.model}
                                            onChange={(e) => setData('model', e.target.value)}
                                            placeholder="e.g., Hiace"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="year">Year</Label>
                                        <Input
                                            id="year"
                                            type="number"
                                            min="1900"
                                            max={new Date().getFullYear() + 1}
                                            value={data.year}
                                            onChange={(e) => setData('year', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="vin">VIN</Label>
                                        <Input
                                            id="vin"
                                            value={data.vin}
                                            onChange={(e) => setData('vin', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="license_plate">License Plate</Label>
                                        <Input
                                            id="license_plate"
                                            value={data.license_plate}
                                            onChange={(e) => setData('license_plate', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="registration_expiry">Registration Expiry</Label>
                                        <Input
                                            id="registration_expiry"
                                            type="date"
                                            value={data.registration_expiry}
                                            onChange={(e) => setData('registration_expiry', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="insurance_policy_number">Insurance Policy Number</Label>
                                        <Input
                                            id="insurance_policy_number"
                                            value={data.insurance_policy_number}
                                            onChange={(e) => setData('insurance_policy_number', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="insurance_expiry">Insurance Expiry</Label>
                                        <Input
                                            id="insurance_expiry"
                                            type="date"
                                            value={data.insurance_expiry}
                                            onChange={(e) => setData('insurance_expiry', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="fuel_type">Fuel Type *</Label>
                                        <Select
                                            value={data.fuel_type}
                                            onValueChange={(value) => setData('fuel_type', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="petrol">Petrol</SelectItem>
                                                <SelectItem value="diesel">Diesel</SelectItem>
                                                <SelectItem value="electric">Electric</SelectItem>
                                                <SelectItem value="hybrid">Hybrid</SelectItem>
                                                <SelectItem value="lpg">LPG</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="fuel_capacity">Fuel Capacity</Label>
                                        <Input
                                            id="fuel_capacity"
                                            type="number"
                                            step="0.01"
                                            value={data.fuel_capacity}
                                            onChange={(e) => setData('fuel_capacity', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="load_capacity">Load Capacity</Label>
                                        <Input
                                            id="load_capacity"
                                            type="number"
                                            step="0.01"
                                            value={data.load_capacity}
                                            onChange={(e) => setData('load_capacity', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="load_capacity_unit">Load Capacity Unit</Label>
                                        <Select
                                            value={data.load_capacity_unit}
                                            onValueChange={(value) => setData('load_capacity_unit', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="kg">Kilograms</SelectItem>
                                                <SelectItem value="tons">Tons</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="odometer_reading">Odometer Reading</Label>
                                        <Input
                                            id="odometer_reading"
                                            type="number"
                                            min="0"
                                            value={data.odometer_reading}
                                            onChange={(e) => setData('odometer_reading', e.target.value)}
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
                                    <Link href={`/vehicles/${vehicle.id}`}>
                                        <Button type="button" variant="outline">
                                            Cancel
                                        </Button>
                                    </Link>
                                    <Button type="submit" disabled={processing}>
                                        {processing ? 'Updating...' : 'Update Vehicle'}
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

