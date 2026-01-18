import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface ElectricityMeter {
    id: number;
    meter_number: string;
    name: string;
}

interface ElectricityReading {
    id: number;
    electricity_meter_id: number;
    reading_date: string;
    meter_reading: number;
    previous_reading: number;
    units_consumed: number;
    cost_per_unit: number;
    total_cost: number;
    fixed_charges: number;
    tax_amount: number;
    total_bill: number;
    currency: string;
    bill_number: string;
    bill_date: string;
    due_date: string;
    payment_status: string;
    notes: string;
}

interface Props {
    reading: ElectricityReading;
    meters: ElectricityMeter[];
}

export default function Edit({ reading, meters }: Props) {
    const formatDateForInput = (dateString: string | undefined): string => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';
        return date.toISOString().split('T')[0];
    };

    const { data, setData, put, processing, errors } = useForm({
        electricity_meter_id: reading.electricity_meter_id?.toString() || '',
        reading_date: formatDateForInput(reading.reading_date),
        meter_reading: reading.meter_reading?.toString() || '',
        previous_reading: reading.previous_reading?.toString() || '',
        units_consumed: reading.units_consumed?.toString() || '',
        cost_per_unit: reading.cost_per_unit?.toString() || '',
        total_cost: reading.total_cost?.toString() || '',
        fixed_charges: reading.fixed_charges?.toString() || '0',
        tax_amount: reading.tax_amount?.toString() || '0',
        total_bill: reading.total_bill?.toString() || '',
        currency: reading.currency || 'USD',
        bill_number: reading.bill_number || '',
        bill_date: formatDateForInput(reading.bill_date),
        due_date: formatDateForInput(reading.due_date),
        payment_status: reading.payment_status || 'pending',
        notes: reading.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/electricity-readings/${reading.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/electricity-readings/${reading.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Electricity Reading
                    </h2>
                </div>
            }
        >
            <Head title="Edit Electricity Reading" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Edit Electricity Reading</CardTitle>
                            <CardDescription>
                                Update the reading details
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="electricity_meter_id">Meter *</Label>
                                        <Select
                                            value={data.electricity_meter_id}
                                            onValueChange={(value) => setData('electricity_meter_id', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a meter" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {meters.map((meter) => (
                                                    <SelectItem key={meter.id} value={meter.id.toString()}>
                                                        {meter.meter_number} - {meter.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.electricity_meter_id && (
                                            <p className="text-sm text-red-600">{errors.electricity_meter_id}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="reading_date">Reading Date *</Label>
                                        <Input
                                            id="reading_date"
                                            type="date"
                                            value={data.reading_date}
                                            onChange={(e) => setData('reading_date', e.target.value)}
                                            required
                                        />
                                        {errors.reading_date && (
                                            <p className="text-sm text-red-600">{errors.reading_date}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="meter_reading">Meter Reading (kWh) *</Label>
                                        <Input
                                            id="meter_reading"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.meter_reading}
                                            onChange={(e) => setData('meter_reading', e.target.value)}
                                            required
                                        />
                                        {errors.meter_reading && (
                                            <p className="text-sm text-red-600">{errors.meter_reading}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="previous_reading">Previous Reading (kWh)</Label>
                                        <Input
                                            id="previous_reading"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.previous_reading}
                                            onChange={(e) => setData('previous_reading', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="units_consumed">Units Consumed (kWh)</Label>
                                        <Input
                                            id="units_consumed"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.units_consumed}
                                            onChange={(e) => setData('units_consumed', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="cost_per_unit">Cost Per Unit</Label>
                                        <Input
                                            id="cost_per_unit"
                                            type="number"
                                            step="0.0001"
                                            min="0"
                                            value={data.cost_per_unit}
                                            onChange={(e) => setData('cost_per_unit', e.target.value)}
                                        />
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
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="fixed_charges">Fixed Charges</Label>
                                        <Input
                                            id="fixed_charges"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.fixed_charges}
                                            onChange={(e) => setData('fixed_charges', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="tax_amount">Tax Amount</Label>
                                        <Input
                                            id="tax_amount"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.tax_amount}
                                            onChange={(e) => setData('tax_amount', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="total_bill">Total Bill</Label>
                                        <Input
                                            id="total_bill"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.total_bill}
                                            onChange={(e) => setData('total_bill', e.target.value)}
                                        />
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
                                                <SelectItem value="ZWL">ZWL</SelectItem>
                                                <SelectItem value="ZAR">ZAR</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="payment_status">Payment Status *</Label>
                                        <Select
                                            value={data.payment_status}
                                            onValueChange={(value) => setData('payment_status', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="pending">Pending</SelectItem>
                                                <SelectItem value="paid">Paid</SelectItem>
                                                <SelectItem value="overdue">Overdue</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="bill_number">Bill Number</Label>
                                        <Input
                                            id="bill_number"
                                            value={data.bill_number}
                                            onChange={(e) => setData('bill_number', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="bill_date">Bill Date</Label>
                                        <Input
                                            id="bill_date"
                                            type="date"
                                            value={data.bill_date}
                                            onChange={(e) => setData('bill_date', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="due_date">Due Date</Label>
                                        <Input
                                            id="due_date"
                                            type="date"
                                            value={data.due_date}
                                            onChange={(e) => setData('due_date', e.target.value)}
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
                                    <Link href={`/electricity-readings/${reading.id}`}>
                                        <Button type="button" variant="outline">
                                            Cancel
                                        </Button>
                                    </Link>
                                    <Button type="submit" disabled={processing}>
                                        {processing ? 'Updating...' : 'Update Reading'}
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

