import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft, Droplet } from 'lucide-react';
import { useState } from 'react';

interface Vehicle {
    id: number;
    name: string;
    vehicle_number: string;
}

interface FuelRecord {
    id: number;
    vehicle_id: number;
    refuel_date: string;
    fuel_station?: string;
    quantity: number;
    unit: string;
    price_per_unit: number;
    total_cost: number;
    currency: string;
    odometer_reading?: number;
    notes?: string;
}

interface Props {
    fuelRecord: FuelRecord;
    vehicles?: Vehicle[];
}

export default function Edit({ fuelRecord, vehicles = [] }: Props) {
    const [calculatedTotal, setCalculatedTotal] = useState<number | null>(null);

    const { data, setData, put, processing, errors } = useForm({
        vehicle_id: fuelRecord.vehicle_id.toString(),
        refuel_date: fuelRecord.refuel_date,
        fuel_station: fuelRecord.fuel_station || '',
        quantity: fuelRecord.quantity.toString(),
        unit: fuelRecord.unit,
        price_per_unit: fuelRecord.price_per_unit.toString(),
        total_cost: fuelRecord.total_cost.toString(),
        currency: fuelRecord.currency,
        odometer_reading: fuelRecord.odometer_reading?.toString() || '',
        notes: fuelRecord.notes || '',
    });

    // Calculate total cost when quantity or price changes
    const calculateTotal = (qty: string, price: string) => {
        const quantity = parseFloat(qty);
        const pricePerUnit = parseFloat(price);
        if (!isNaN(quantity) && !isNaN(pricePerUnit) && quantity > 0 && pricePerUnit > 0) {
            const total = quantity * pricePerUnit;
            setCalculatedTotal(total);
            setData('total_cost', total.toFixed(2));
        } else {
            setCalculatedTotal(null);
            setData('total_cost', '');
        }
    };

    const handleQuantityChange = (value: string) => {
        setData('quantity', value);
        calculateTotal(value, data.price_per_unit);
    };

    const handlePriceChange = (value: string) => {
        setData('price_per_unit', value);
        calculateTotal(data.quantity, value);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/fuel-records/${fuelRecord.id}`);
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/fuel-records/${fuelRecord.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Logistics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Edit Fuel Record
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Edit Fuel Record" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Droplet className="h-5 w-5" />
                            Fuel Record Information
                        </CardTitle>
                        <CardDescription>
                            Update fuel consumption and refueling details
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="vehicle_id">Vehicle *</Label>
                                    <Select
                                        value={data.vehicle_id || undefined}
                                        onValueChange={(value) => setData('vehicle_id', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select vehicle" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {vehicles.map((vehicle) => (
                                                <SelectItem key={vehicle.id} value={vehicle.id.toString()}>
                                                    {vehicle.name} ({vehicle.vehicle_number})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.vehicle_id && (
                                        <p className="text-sm text-red-600">{errors.vehicle_id}</p>
                                    )}
                                    {vehicles.length === 0 && (
                                        <p className="text-sm text-yellow-600">
                                            No active vehicles found. Please create a vehicle first.
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="refuel_date">Refuel Date *</Label>
                                    <Input
                                        id="refuel_date"
                                        type="date"
                                        value={data.refuel_date}
                                        onChange={(e) => setData('refuel_date', e.target.value)}
                                        required
                                    />
                                    {errors.refuel_date && (
                                        <p className="text-sm text-red-600">{errors.refuel_date}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="fuel_station">Fuel Station</Label>
                                    <Input
                                        id="fuel_station"
                                        value={data.fuel_station}
                                        onChange={(e) => setData('fuel_station', e.target.value)}
                                        placeholder="Name of fuel station"
                                    />
                                    {errors.fuel_station && (
                                        <p className="text-sm text-red-600">{errors.fuel_station}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="odometer_reading">Odometer Reading (km)</Label>
                                    <Input
                                        id="odometer_reading"
                                        type="number"
                                        value={data.odometer_reading}
                                        onChange={(e) => setData('odometer_reading', e.target.value)}
                                        placeholder="Current mileage"
                                    />
                                    {errors.odometer_reading && (
                                        <p className="text-sm text-red-600">{errors.odometer_reading}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="quantity">Quantity *</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="quantity"
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            value={data.quantity}
                                            onChange={(e) => handleQuantityChange(e.target.value)}
                                            placeholder="0.00"
                                            required
                                            className="flex-1"
                                        />
                                        <Select
                                            value={data.unit}
                                            onValueChange={(value) => setData('unit', value)}
                                        >
                                            <SelectTrigger className="w-32">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="litres">Litres</SelectItem>
                                                <SelectItem value="gallons">Gallons</SelectItem>
                                                <SelectItem value="liters">Liters</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {errors.quantity && (
                                        <p className="text-sm text-red-600">{errors.quantity}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="price_per_unit">Price per Unit *</Label>
                                    <Input
                                        id="price_per_unit"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.price_per_unit}
                                        onChange={(e) => handlePriceChange(e.target.value)}
                                        placeholder="0.00"
                                        required
                                    />
                                    {errors.price_per_unit && (
                                        <p className="text-sm text-red-600">{errors.price_per_unit}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="total_cost">Total Cost</Label>
                                    <Input
                                        id="total_cost"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.total_cost}
                                        onChange={(e) => setData('total_cost', e.target.value)}
                                        placeholder="Auto-calculated"
                                        readOnly={calculatedTotal !== null}
                                        className={calculatedTotal !== null ? 'bg-gray-50' : ''}
                                    />
                                    {calculatedTotal !== null && (
                                        <p className="text-xs text-gray-500">
                                            Auto-calculated: {calculatedTotal.toFixed(2)}
                                        </p>
                                    )}
                                    {errors.total_cost && (
                                        <p className="text-sm text-red-600">{errors.total_cost}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="currency">Currency *</Label>
                                    <Select
                                        value={data.currency}
                                        onValueChange={(value) => setData('currency', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="USD">USD</SelectItem>
                                            <SelectItem value="ZAR">ZAR</SelectItem>
                                            <SelectItem value="ZIG">ZIG</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.currency && (
                                        <p className="text-sm text-red-600">{errors.currency}</p>
                                    )}
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <textarea
                                        id="notes"
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        placeholder="Additional notes about this refueling..."
                                    />
                                    {errors.notes && (
                                        <p className="text-sm text-red-600">{errors.notes}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href={`/fuel-records/${fuelRecord.id}`}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing || vehicles.length === 0}>
                                    {processing ? 'Updating...' : 'Update Fuel Record'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
