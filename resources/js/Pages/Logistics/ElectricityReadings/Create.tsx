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

interface Props {
    meters: ElectricityMeter[];
}

export default function Create({ meters }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        electricity_meter_id: '',
        reading_date: new Date().toISOString().split('T')[0],
        meter_reading: '',
        cost_per_unit: '',
        fixed_charges: '0',
        tax_amount: '0',
        currency: 'USD',
        bill_number: '',
        bill_date: '',
        due_date: '',
        payment_status: 'pending',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/electricity-readings');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/electricity-readings">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Logistics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add Electricity Reading
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Electricity Reading" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Electricity Reading Information</CardTitle>
                        <CardDescription>
                            Record a new electricity meter reading
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                                        placeholder="0.00"
                                        required
                                    />
                                    {errors.meter_reading && (
                                        <p className="text-sm text-red-600">{errors.meter_reading}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="cost_per_unit">Cost Per Unit (kWh)</Label>
                                    <Input
                                        id="cost_per_unit"
                                        type="number"
                                        step="0.0001"
                                        min="0"
                                        value={data.cost_per_unit}
                                        onChange={(e) => setData('cost_per_unit', e.target.value)}
                                        placeholder="0.0000"
                                    />
                                    {errors.cost_per_unit && (
                                        <p className="text-sm text-red-600">{errors.cost_per_unit}</p>
                                    )}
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
                                        placeholder="0.00"
                                    />
                                    {errors.fixed_charges && (
                                        <p className="text-sm text-red-600">{errors.fixed_charges}</p>
                                    )}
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
                                        placeholder="0.00"
                                    />
                                    {errors.tax_amount && (
                                        <p className="text-sm text-red-600">{errors.tax_amount}</p>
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
                                            <SelectItem value="ZWL">ZWL</SelectItem>
                                            <SelectItem value="ZAR">ZAR</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.currency && (
                                        <p className="text-sm text-red-600">{errors.currency}</p>
                                    )}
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
                                    {errors.payment_status && (
                                        <p className="text-sm text-red-600">{errors.payment_status}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="bill_number">Bill Number</Label>
                                    <Input
                                        id="bill_number"
                                        value={data.bill_number}
                                        onChange={(e) => setData('bill_number', e.target.value)}
                                        placeholder="Utility bill number"
                                    />
                                    {errors.bill_number && (
                                        <p className="text-sm text-red-600">{errors.bill_number}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="bill_date">Bill Date</Label>
                                    <Input
                                        id="bill_date"
                                        type="date"
                                        value={data.bill_date}
                                        onChange={(e) => setData('bill_date', e.target.value)}
                                    />
                                    {errors.bill_date && (
                                        <p className="text-sm text-red-600">{errors.bill_date}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="due_date">Due Date</Label>
                                    <Input
                                        id="due_date"
                                        type="date"
                                        value={data.due_date}
                                        onChange={(e) => setData('due_date', e.target.value)}
                                    />
                                    {errors.due_date && (
                                        <p className="text-sm text-red-600">{errors.due_date}</p>
                                    )}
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
                                    {errors.notes && (
                                        <p className="text-sm text-red-600">{errors.notes}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href="/electricity-readings">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Creating...' : 'Create Reading'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

