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
    location: string;
    meter_type: string;
    utility_provider: string;
    account_number: string;
    phase: string;
    voltage: number;
    amperage: number;
    status: string;
    installation_date: string;
    last_calibration_date: string;
    notes: string;
}

interface Props {
    meter: ElectricityMeter;
}

export default function Edit({ meter }: Props) {
    const formatDateForInput = (dateString: string | undefined): string => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';
        return date.toISOString().split('T')[0];
    };

    const { data, setData, put, processing, errors } = useForm({
        meter_number: meter.meter_number || '',
        name: meter.name || '',
        location: meter.location || '',
        meter_type: meter.meter_type || 'main',
        utility_provider: meter.utility_provider || '',
        account_number: meter.account_number || '',
        phase: meter.phase || 'single',
        voltage: meter.voltage?.toString() || '',
        amperage: meter.amperage?.toString() || '',
        status: meter.status || 'active',
        installation_date: formatDateForInput(meter.installation_date),
        last_calibration_date: formatDateForInput(meter.last_calibration_date),
        notes: meter.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/electricity-meters/${meter.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/electricity-meters/${meter.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Meter: {meter.name}
                    </h2>
                </div>
            }
        >
            <Head title={`Edit Meter: ${meter.name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Edit Electricity Meter Information</CardTitle>
                            <CardDescription>
                                Update the details for {meter.name}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="meter_number">Meter Number *</Label>
                                        <Input
                                            id="meter_number"
                                            value={data.meter_number}
                                            onChange={(e) => setData('meter_number', e.target.value)}
                                            required
                                        />
                                        {errors.meter_number && (
                                            <p className="text-sm text-red-600">{errors.meter_number}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="name">Meter Name *</Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            required
                                        />
                                        {errors.name && (
                                            <p className="text-sm text-red-600">{errors.name}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="location">Location *</Label>
                                        <Input
                                            id="location"
                                            value={data.location}
                                            onChange={(e) => setData('location', e.target.value)}
                                            required
                                        />
                                        {errors.location && (
                                            <p className="text-sm text-red-600">{errors.location}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="meter_type">Meter Type *</Label>
                                        <Select
                                            value={data.meter_type}
                                            onValueChange={(value) => setData('meter_type', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="main">Main</SelectItem>
                                                <SelectItem value="sub_meter">Sub Meter</SelectItem>
                                                <SelectItem value="solar">Solar</SelectItem>
                                                <SelectItem value="generator">Generator</SelectItem>
                                            </SelectContent>
                                        </Select>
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
                                                <SelectItem value="inactive">Inactive</SelectItem>
                                                <SelectItem value="faulty">Faulty</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="utility_provider">Utility Provider</Label>
                                        <Input
                                            id="utility_provider"
                                            value={data.utility_provider}
                                            onChange={(e) => setData('utility_provider', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="account_number">Account Number</Label>
                                        <Input
                                            id="account_number"
                                            value={data.account_number}
                                            onChange={(e) => setData('account_number', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="phase">Phase *</Label>
                                        <Select
                                            value={data.phase}
                                            onValueChange={(value) => setData('phase', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="single">Single</SelectItem>
                                                <SelectItem value="three">Three</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="voltage">Voltage (V)</Label>
                                        <Input
                                            id="voltage"
                                            type="number"
                                            step="0.01"
                                            value={data.voltage}
                                            onChange={(e) => setData('voltage', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="amperage">Amperage (A)</Label>
                                        <Input
                                            id="amperage"
                                            type="number"
                                            step="0.01"
                                            value={data.amperage}
                                            onChange={(e) => setData('amperage', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="installation_date">Installation Date</Label>
                                        <Input
                                            id="installation_date"
                                            type="date"
                                            value={data.installation_date}
                                            onChange={(e) => setData('installation_date', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="last_calibration_date">Last Calibration Date</Label>
                                        <Input
                                            id="last_calibration_date"
                                            type="date"
                                            value={data.last_calibration_date}
                                            onChange={(e) => setData('last_calibration_date', e.target.value)}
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
                                    <Link href={`/electricity-meters/${meter.id}`}>
                                        <Button type="button" variant="outline">
                                            Cancel
                                        </Button>
                                    </Link>
                                    <Button type="submit" disabled={processing}>
                                        {processing ? 'Updating...' : 'Update Meter'}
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

