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
    gender: string;
}

interface Props {
    animals?: Animal[];
}

export default function Create({ animals = [] }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        female_animal_id: '',
        male_animal_id: '',
        breeding_date: new Date().toISOString().split('T')[0],
        breeding_method: 'natural',
        expected_due_date: '',
        actual_due_date: '',
        pregnancy_status: '',
        pregnancy_check_date: '',
        offspring_count: '',
        notes: '',
    });

    const femaleAnimals = animals.filter(a => a.gender === 'female' || a.gender === 'F');
    const maleAnimals = animals.filter(a => a.gender === 'male' || a.gender === 'M');

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/breeding-records');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/breeding-records">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Livestock</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add Breeding Record
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Breeding Record" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Breeding Record Information</CardTitle>
                    <CardDescription>
                        Record breeding and reproduction information
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="female_animal_id">Female Animal *</Label>
                                <Select
                                    value={data.female_animal_id}
                                    onValueChange={(value) => setData('female_animal_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select female animal" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {femaleAnimals.map((animal) => (
                                            <SelectItem key={animal.id} value={animal.id.toString()}>
                                                {animal.name || animal.animal_id}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.female_animal_id && (
                                    <p className="text-sm text-red-600">{errors.female_animal_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="male_animal_id">Male Animal (Optional)</Label>
                                <Select
                                    value={data.male_animal_id || undefined}
                                    onValueChange={(value) => setData('male_animal_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select male animal (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {maleAnimals.map((animal) => (
                                            <SelectItem key={animal.id} value={animal.id.toString()}>
                                                {animal.name || animal.animal_id}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="breeding_date">Breeding Date *</Label>
                                <Input
                                    id="breeding_date"
                                    type="date"
                                    value={data.breeding_date}
                                    onChange={(e) => setData('breeding_date', e.target.value)}
                                    required
                                />
                                {errors.breeding_date && (
                                    <p className="text-sm text-red-600">{errors.breeding_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="breeding_method">Breeding Method *</Label>
                                <Select
                                    value={data.breeding_method}
                                    onValueChange={(value) => setData('breeding_method', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="natural">Natural</SelectItem>
                                        <SelectItem value="artificial_insemination">Artificial Insemination</SelectItem>
                                        <SelectItem value="embryo_transfer">Embryo Transfer</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="expected_due_date">Expected Due Date</Label>
                                <Input
                                    id="expected_due_date"
                                    type="date"
                                    value={data.expected_due_date}
                                    onChange={(e) => setData('expected_due_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="actual_due_date">Actual Due Date</Label>
                                <Input
                                    id="actual_due_date"
                                    type="date"
                                    value={data.actual_due_date}
                                    onChange={(e) => setData('actual_due_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="pregnancy_status">Pregnancy Status</Label>
                                <Select
                                    value={data.pregnancy_status}
                                    onValueChange={(value) => setData('pregnancy_status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pregnant">Pregnant</SelectItem>
                                        <SelectItem value="not_pregnant">Not Pregnant</SelectItem>
                                        <SelectItem value="aborted">Aborted</SelectItem>
                                        <SelectItem value="unknown">Unknown</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="pregnancy_check_date">Pregnancy Check Date</Label>
                                <Input
                                    id="pregnancy_check_date"
                                    type="date"
                                    value={data.pregnancy_check_date}
                                    onChange={(e) => setData('pregnancy_check_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="offspring_count">Offspring Count</Label>
                                <Input
                                    id="offspring_count"
                                    type="number"
                                    min="0"
                                    value={data.offspring_count}
                                    onChange={(e) => setData('offspring_count', e.target.value)}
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
                            <Link href="/breeding-records">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Breeding Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

