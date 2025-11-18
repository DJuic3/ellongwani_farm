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
        weighing_date: new Date().toISOString().split('T')[0],
        weighing_time: '',
        weight: '',
        unit: 'kg',
        weighing_purpose: 'routine',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/weight-records');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/weight-records">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Livestock</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add Weight Record
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Weight Record" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Weight Record Information</CardTitle>
                    <CardDescription>
                        Record animal weight and growth data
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
                                <Label htmlFor="weighing_date">Weighing Date *</Label>
                                <Input
                                    id="weighing_date"
                                    type="date"
                                    value={data.weighing_date}
                                    onChange={(e) => setData('weighing_date', e.target.value)}
                                    required
                                />
                                {errors.weighing_date && (
                                    <p className="text-sm text-red-600">{errors.weighing_date}</p>
                                )}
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
                                        placeholder="0.00"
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
                                {errors.weight && (
                                    <p className="text-sm text-red-600">{errors.weight}</p>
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
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href="/weight-records">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Weight Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

