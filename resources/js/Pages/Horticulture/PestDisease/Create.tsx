import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Crop {
    id: number;
    name: string;
}

interface Props {
    crops: Crop[];
}

export default function Create({ crops }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        crop_id: '',
        location: '',
        record_date: new Date().toISOString().split('T')[0],
        type: 'pest',
        name: '',
        severity: 'low',
        affected_area: '',
        area_unit: 'hectares',
        symptoms: '',
        treatment: '',
        pesticide_used: '',
        pesticide_quantity: '',
        pesticide_unit: 'liters',
        treatment_date: '',
        status: 'detected',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/pest-disease');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/pest-disease">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Horticulture</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add Pest/Disease Record
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Pest/Disease Record" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Pest/Disease Record Information</CardTitle>
                    <CardDescription>
                        Record pest and disease monitoring information
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="crop_id">Crop (Optional)</Label>
                                <Select
                                    value={data.crop_id || undefined}
                                    onValueChange={(value) => setData('crop_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select crop (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {crops.map((crop) => (
                                            <SelectItem key={crop.id} value={crop.id.toString()}>
                                                {crop.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="location">Location *</Label>
                                <Input
                                    id="location"
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                    placeholder="Field location"
                                    required
                                />
                                {errors.location && (
                                    <p className="text-sm text-red-600">{errors.location}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="record_date">Record Date *</Label>
                                <Input
                                    id="record_date"
                                    type="date"
                                    value={data.record_date}
                                    onChange={(e) => setData('record_date', e.target.value)}
                                    required
                                />
                                {errors.record_date && (
                                    <p className="text-sm text-red-600">{errors.record_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="type">Type *</Label>
                                <Select
                                    value={data.type}
                                    onValueChange={(value) => setData('type', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pest">Pest</SelectItem>
                                        <SelectItem value="disease">Disease</SelectItem>
                                        <SelectItem value="weed">Weed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="name">Name *</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Pest or disease name"
                                    required
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-600">{errors.name}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="severity">Severity *</Label>
                                <Select
                                    value={data.severity}
                                    onValueChange={(value) => setData('severity', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                        <SelectItem value="critical">Critical</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="affected_area">Affected Area</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="affected_area"
                                        type="number"
                                        step="0.01"
                                        value={data.affected_area}
                                        onChange={(e) => setData('affected_area', e.target.value)}
                                        placeholder="0.00"
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.area_unit}
                                        onValueChange={(value) => setData('area_unit', value)}
                                    >
                                        <SelectTrigger className="w-32">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="hectares">hectares</SelectItem>
                                            <SelectItem value="acres">acres</SelectItem>
                                            <SelectItem value="m²">m²</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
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
                                        <SelectItem value="detected">Detected</SelectItem>
                                        <SelectItem value="treated">Treated</SelectItem>
                                        <SelectItem value="resolved">Resolved</SelectItem>
                                        <SelectItem value="ongoing">Ongoing</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="symptoms">Symptoms</Label>
                                <textarea
                                    id="symptoms"
                                    value={data.symptoms}
                                    onChange={(e) => setData('symptoms', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Observed symptoms..."
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="treatment">Treatment</Label>
                                <textarea
                                    id="treatment"
                                    value={data.treatment}
                                    onChange={(e) => setData('treatment', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Treatment plan..."
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="pesticide_used">Pesticide Used</Label>
                                <Input
                                    id="pesticide_used"
                                    value={data.pesticide_used}
                                    onChange={(e) => setData('pesticide_used', e.target.value)}
                                    placeholder="Pesticide name"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="pesticide_quantity">Pesticide Quantity</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="pesticide_quantity"
                                        type="number"
                                        step="0.01"
                                        value={data.pesticide_quantity}
                                        onChange={(e) => setData('pesticide_quantity', e.target.value)}
                                        placeholder="0.00"
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.pesticide_unit}
                                        onValueChange={(value) => setData('pesticide_unit', value)}
                                    >
                                        <SelectTrigger className="w-32">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="liters">liters</SelectItem>
                                            <SelectItem value="ml">ml</SelectItem>
                                            <SelectItem value="kg">kg</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="treatment_date">Treatment Date</Label>
                                <Input
                                    id="treatment_date"
                                    type="date"
                                    value={data.treatment_date}
                                    onChange={(e) => setData('treatment_date', e.target.value)}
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
                            <Link href="/pest-disease">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Pest/Disease Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
