import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        meter_number: '',
        name: '',
        location: '',
        meter_type: 'main',
        utility_provider: '',
        account_number: '',
        phase: 'single',
        voltage: '',
        amperage: '',
        status: 'active',
        installation_date: '',
        last_calibration_date: '',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/electricity-meters');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/electricity-meters">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Logistics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add New Electricity Meter
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Electricity Meter" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Electricity Meter Information</CardTitle>
                        <CardDescription>
                            Enter the details for the new electricity meter
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="meter_number">Meter Number *</Label>
                                    <Input
                                        id="meter_number"
                                        value={data.meter_number}
                                        onChange={(e) => setData('meter_number', e.target.value)}
                                        placeholder="e.g., MET-001"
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
                                        placeholder="e.g., Main Building Meter"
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
                                        placeholder="Building/area where meter is located"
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
                                    {errors.meter_type && (
                                        <p className="text-sm text-red-600">{errors.meter_type}</p>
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
                                            <SelectItem value="inactive">Inactive</SelectItem>
                                            <SelectItem value="faulty">Faulty</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.status && (
                                        <p className="text-sm text-red-600">{errors.status}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="utility_provider">Utility Provider</Label>
                                    <Input
                                        id="utility_provider"
                                        value={data.utility_provider}
                                        onChange={(e) => setData('utility_provider', e.target.value)}
                                        placeholder="Electricity company name"
                                    />
                                    {errors.utility_provider && (
                                        <p className="text-sm text-red-600">{errors.utility_provider}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="account_number">Account Number</Label>
                                    <Input
                                        id="account_number"
                                        value={data.account_number}
                                        onChange={(e) => setData('account_number', e.target.value)}
                                        placeholder="Utility account number"
                                    />
                                    {errors.account_number && (
                                        <p className="text-sm text-red-600">{errors.account_number}</p>
                                    )}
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
                                    {errors.phase && (
                                        <p className="text-sm text-red-600">{errors.phase}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="voltage">Voltage (V)</Label>
                                    <Input
                                        id="voltage"
                                        type="number"
                                        step="0.01"
                                        value={data.voltage}
                                        onChange={(e) => setData('voltage', e.target.value)}
                                        placeholder="e.g., 220, 240"
                                    />
                                    {errors.voltage && (
                                        <p className="text-sm text-red-600">{errors.voltage}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="amperage">Amperage (A)</Label>
                                    <Input
                                        id="amperage"
                                        type="number"
                                        step="0.01"
                                        value={data.amperage}
                                        onChange={(e) => setData('amperage', e.target.value)}
                                        placeholder="e.g., 15, 20"
                                    />
                                    {errors.amperage && (
                                        <p className="text-sm text-red-600">{errors.amperage}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="installation_date">Installation Date</Label>
                                    <Input
                                        id="installation_date"
                                        type="date"
                                        value={data.installation_date}
                                        onChange={(e) => setData('installation_date', e.target.value)}
                                    />
                                    {errors.installation_date && (
                                        <p className="text-sm text-red-600">{errors.installation_date}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="last_calibration_date">Last Calibration Date</Label>
                                    <Input
                                        id="last_calibration_date"
                                        type="date"
                                        value={data.last_calibration_date}
                                        onChange={(e) => setData('last_calibration_date', e.target.value)}
                                    />
                                    {errors.last_calibration_date && (
                                        <p className="text-sm text-red-600">{errors.last_calibration_date}</p>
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
                                <Link href="/electricity-meters">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Creating...' : 'Create Meter'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

