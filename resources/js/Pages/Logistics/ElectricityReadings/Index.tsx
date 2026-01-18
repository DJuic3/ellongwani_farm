import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, Eye, Edit, Trash2, Zap, DollarSign, Filter, Search } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface ElectricityReading {
    id: number;
    reading_date: string;
    meter_reading: number;
    units_consumed: number;
    total_bill: number;
    payment_status: string;
    electricity_meter: {
        id: number;
        meter_number: string;
        name: string;
    };
}

interface ElectricityMeter {
    id: number;
    meter_number: string;
    name: string;
}

interface Stats {
    total_readings: number;
    this_month_consumption: number;
    this_month_cost: number;
    unpaid_bills: number;
}

interface Props {
    readings: PaginatedData<ElectricityReading>;
    meters: ElectricityMeter[];
    stats?: Stats;
    noFarm?: boolean;
    filters?: {
        search?: string;
        meter_id?: string;
        payment_status?: string;
    };
}

export default function Index({ readings, meters, stats, noFarm, filters = {} }: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        meter_id: filters.meter_id || '',
        payment_status: filters.payment_status || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this reading?')) {
            router.delete(`/electricity-readings/${id}`);
        }
    };

    const handleInputChange = (field: keyof typeof localFilters, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        router.get('/electricity-readings', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = {
            search: '',
            meter_id: '',
            payment_status: '',
        };
        setLocalFilters(cleared);
        router.get('/electricity-readings', {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Logistics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Electricity Readings
                        </h2>
                    </div>
                    <Link href="/electricity-readings/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Reading
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Electricity Readings" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view electricity readings.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Total Readings</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Zap className="h-6 w-6" />
                                        {stats.total_readings || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-green-100">This Month Consumption</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white">
                                        {Number(stats.this_month_consumption || 0).toFixed(1)}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-green-100">
                                    kWh
                                </CardContent>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-amber-100">This Month Cost</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <DollarSign className="h-6 w-6" />
                                        {Number(stats.this_month_cost || 0).toFixed(2)}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-red-500 via-rose-500 to-pink-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-red-100">Unpaid Bills</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white">
                                        {stats.unpaid_bills || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    {/* Filters */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Filter className="h-5 w-5" />
                                Filters
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                                <div className="space-y-2">
                                    <Label htmlFor="meter_id">Meter</Label>
                                    <Select
                                        value={localFilters.meter_id}
                                        onValueChange={(value) => handleInputChange('meter_id', value)}
                                    >
                                        <SelectTrigger id="meter_id">
                                            <SelectValue placeholder="All meters" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {meters.map((meter) => (
                                                <SelectItem key={meter.id} value={meter.id.toString()}>
                                                    {meter.meter_number} - {meter.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="payment_status">Payment Status</Label>
                                    <Select
                                        value={localFilters.payment_status}
                                        onValueChange={(value) => handleInputChange('payment_status', value)}
                                    >
                                        <SelectTrigger id="payment_status">
                                            <SelectValue placeholder="All statuses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="paid">Paid</SelectItem>
                                            <SelectItem value="overdue">Overdue</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-end gap-2">
                                    <Button onClick={applyFilters} className="flex-1">
                                        Apply
                                    </Button>
                                    <Button onClick={resetFilters} variant="outline">
                                        Reset
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Electricity Readings</CardTitle>
                            <CardDescription>
                                Track electricity consumption and billing
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Reading Date</TableHead>
                                        <TableHead>Meter</TableHead>
                                        <TableHead>Meter Reading</TableHead>
                                        <TableHead>Units Consumed</TableHead>
                                        <TableHead>Total Bill</TableHead>
                                        <TableHead>Payment Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {readings.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No readings found. Add your first reading to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        readings.data.map((reading) => (
                                            <TableRow key={reading.id}>
                                                <TableCell>
                                                    {new Date(reading.reading_date).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                    {reading.electricity_meter?.meter_number} - {reading.electricity_meter?.name}
                                                </TableCell>
                                                <TableCell>{reading.meter_reading?.toLocaleString() || 0} kWh</TableCell>
                                                <TableCell>{reading.units_consumed?.toLocaleString() || 0} kWh</TableCell>
                                                <TableCell className="font-semibold">
                                                    ${reading.total_bill?.toFixed(2) || '0.00'}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        reading.payment_status === 'paid' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : reading.payment_status === 'overdue'
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-amber-100 text-amber-800'
                                                    }`}>
                                                        {reading.payment_status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/electricity-readings/${reading.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/electricity-readings/${reading.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(reading.id)}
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

                            {readings.links && readings.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {readings.from} to {readings.to} of {readings.total} readings
                                    </div>
                                    <div className="flex gap-2">
                                        {readings.links.map((link, index) => (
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

