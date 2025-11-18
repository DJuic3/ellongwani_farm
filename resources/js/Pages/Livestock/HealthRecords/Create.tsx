import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Animal {
    id: number;
    animal_id: string;
    name: string;
}

interface Props {
    animals: Animal[];
}

export default function Create({ animals }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        animal_id: '',
        record_date: new Date().toISOString().split('T')[0],
        health_status: 'healthy',
        condition: '',
        symptoms: '',
        diagnosis: '',
        treatment: '',
        medication: '',
        medication_dosage: '',
        medication_unit: '',
        treatment_start_date: '',
        treatment_end_date: '',
        veterinarian_id: '',
        cost: '',
        cost_currency: 'USD',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/health-records');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/health-records">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Livestock</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add Health Record
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Health Record" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Health Record Information</CardTitle>
                    <CardDescription>
                        Record animal health status and medical information
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="animal_id">Animal *</Label>
                                <Select
                                    value={data.animal_id}
                                    onValueChange={(value) => setData('animal_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select animal" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {animals.map((animal) => (
                                            <SelectItem key={animal.id} value={animal.id.toString()}>
                                                {animal.name || animal.animal_id}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.animal_id && (
                                    <p className="text-sm text-red-600">{errors.animal_id}</p>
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
                                <Label htmlFor="health_status">Health Status *</Label>
                                <Select
                                    value={data.health_status}
                                    onValueChange={(value) => setData('health_status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="healthy">Healthy</SelectItem>
                                        <SelectItem value="sick">Sick</SelectItem>
                                        <SelectItem value="injured">Injured</SelectItem>
                                        <SelectItem value="recovering">Recovering</SelectItem>
                                        <SelectItem value="quarantine">Quarantine</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.health_status && (
                                    <p className="text-sm text-red-600">{errors.health_status}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="condition">Condition</Label>
                                <Input
                                    id="condition"
                                    value={data.condition}
                                    onChange={(e) => setData('condition', e.target.value)}
                                    placeholder="Disease or injury name"
                                />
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
                                <Label htmlFor="diagnosis">Diagnosis</Label>
                                <textarea
                                    id="diagnosis"
                                    value={data.diagnosis}
                                    onChange={(e) => setData('diagnosis', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Diagnosis details..."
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
                                <Label htmlFor="medication">Medication</Label>
                                <Input
                                    id="medication"
                                    value={data.medication}
                                    onChange={(e) => setData('medication', e.target.value)}
                                    placeholder="Medication name"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="medication_dosage">Dosage</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="medication_dosage"
                                        type="number"
                                        step="0.01"
                                        value={data.medication_dosage}
                                        onChange={(e) => setData('medication_dosage', e.target.value)}
                                        placeholder="0.00"
                                        className="flex-1"
                                    />
                                    <Input
                                        value={data.medication_unit}
                                        onChange={(e) => setData('medication_unit', e.target.value)}
                                        placeholder="Unit"
                                        className="w-24"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="treatment_start_date">Treatment Start Date</Label>
                                <Input
                                    id="treatment_start_date"
                                    type="date"
                                    value={data.treatment_start_date}
                                    onChange={(e) => setData('treatment_start_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="treatment_end_date">Treatment End Date</Label>
                                <Input
                                    id="treatment_end_date"
                                    type="date"
                                    value={data.treatment_end_date}
                                    onChange={(e) => setData('treatment_end_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="cost">Cost</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="cost"
                                        type="number"
                                        step="0.01"
                                        value={data.cost}
                                        onChange={(e) => setData('cost', e.target.value)}
                                        placeholder="0.00"
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.cost_currency}
                                        onValueChange={(value) => setData('cost_currency', value)}
                                    >
                                        <SelectTrigger className="w-24">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="USD">USD</SelectItem>
                                            <SelectItem value="ZAR">ZAR</SelectItem>
                                            <SelectItem value="ZIG">ZIG</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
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
                            <Link href="/health-records">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Health Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

