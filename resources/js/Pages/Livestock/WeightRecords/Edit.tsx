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

interface WeightRecord {
    id: number;
    animal_id: number;
    weighing_date: string;
    weighing_time: string;
    weight: number;
    unit: string;
    weighing_purpose: string;
    notes: string;
}

interface Props {
    weightRecord: WeightRecord;
    animals: Animal[];
}

export default function Edit({ weightRecord, animals }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        animal_id: weightRecord.animal_id.toString(),
        weighing_date: weightRecord.weighing_date,
        weighing_time: weightRecord.weighing_time || '',
        weight: weightRecord.weight.toString(),
        unit: weightRecord.unit,
        weighing_purpose: weightRecord.weighing_purpose,
        notes: weightRecord.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/weight-records/${weightRecord.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/weight-records/${weightRecord.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Weight Record
                    </h2>
                </div>
            }
        >
            <Head title="Edit Weight Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Weight Record Information</CardTitle>
                    <CardDescription>
                        Update the weight record details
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
                                <Label htmlFor="weighing_date">Weighing Date *</Label>
                                <Input
                                    id="weighing_date"
                                    type="date"
                                    value={data.weighing_date}
                                    onChange={(e) => setData('weighing_date', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="weighing_time">Weighing Time</Label>
                                <Input
                                    id="weighing_time"
                                    type="time"
                                    value={data.weighing_time}
                                    onChange={(e) => setData('weighing_time', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="weighing_purpose">Weighing Purpose *</Label>
                                <Select
                                    value={data.weighing_purpose}
                                    onValueChange={(value) => setData('weighing_purpose', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="routine">Routine</SelectItem>
                                        <SelectItem value="pre_breeding">Pre-Breeding</SelectItem>
                                        <SelectItem value="pre_slaughter">Pre-Slaughter</SelectItem>
                                        <SelectItem value="health_check">Health Check</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="weight">Weight *</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="weight"
                                        type="number"
                                        step="0.01"
                                        value={data.weight}
                                        onChange={(e) => setData('weight', e.target.value)}
                                        required
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.unit}
                                        onValueChange={(value) => setData('unit', value)}
                                    >
                                        <SelectTrigger className="w-24">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="kg">kg</SelectItem>
                                            <SelectItem value="lbs">lbs</SelectItem>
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
                            <Link href={`/weight-records/${weightRecord.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Weight Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

