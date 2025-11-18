import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Animal {
    id: number;
    animal_id: string;
    name: string;
}

interface HealthRecord {
    id: number;
    animal_id: number;
    record_date: string;
    health_status: string;
    condition: string;
    symptoms: string;
    diagnosis: string;
    treatment: string;
    medication: string;
    medication_dosage: number;
    medication_unit: string;
    treatment_start_date: string;
    treatment_end_date: string;
    cost: number;
    cost_currency: string;
    notes: string;
}

interface Props {
    healthRecord: HealthRecord;
    animals: Animal[];
}

export default function Edit({ healthRecord, animals }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        animal_id: healthRecord.animal_id.toString(),
        record_date: healthRecord.record_date,
        health_status: healthRecord.health_status,
        condition: healthRecord.condition || '',
        symptoms: healthRecord.symptoms || '',
        diagnosis: healthRecord.diagnosis || '',
        treatment: healthRecord.treatment || '',
        medication: healthRecord.medication || '',
        medication_dosage: healthRecord.medication_dosage?.toString() || '',
        medication_unit: healthRecord.medication_unit || '',
        treatment_start_date: healthRecord.treatment_start_date || '',
        treatment_end_date: healthRecord.treatment_end_date || '',
        veterinarian_id: '',
        cost: healthRecord.cost?.toString() || '',
        cost_currency: healthRecord.cost_currency,
        notes: healthRecord.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/health-records/${healthRecord.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/health-records/${healthRecord.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Health Record
                    </h2>
                </div>
            }
        >
            <Head title="Edit Health Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Health Record Information</CardTitle>
                    <CardDescription>
                        Update the health record details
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
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {animals.map((animal) => (
                                            <SelectItem key={animal.id} value={animal.id.toString()}>
                                                {animal.name || animal.animal_id}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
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
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="condition">Condition</Label>
                                <Input
                                    id="condition"
                                    value={data.condition}
                                    onChange={(e) => setData('condition', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="symptoms">Symptoms</Label>
                                <textarea
                                    id="symptoms"
                                    value={data.symptoms}
                                    onChange={(e) => setData('symptoms', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="diagnosis">Diagnosis</Label>
                                <textarea
                                    id="diagnosis"
                                    value={data.diagnosis}
                                    onChange={(e) => setData('diagnosis', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="treatment">Treatment</Label>
                                <textarea
                                    id="treatment"
                                    value={data.treatment}
                                    onChange={(e) => setData('treatment', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="medication">Medication</Label>
                                <Input
                                    id="medication"
                                    value={data.medication}
                                    onChange={(e) => setData('medication', e.target.value)}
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
                                        className="flex-1"
                                    />
                                    <Input
                                        value={data.medication_unit}
                                        onChange={(e) => setData('medication_unit', e.target.value)}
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
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href={`/health-records/${healthRecord.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Health Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

