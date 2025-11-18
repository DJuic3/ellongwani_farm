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
    animals?: Animal[];
}

export default function Create({ animals = [] }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        animal_id: '',
        feeding_group: '',
        feeding_date: new Date().toISOString().split('T')[0],
        feeding_time: '',
        feed_type: '',
        quantity: '',
        unit: 'kg',
        supplements: '',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/feeding-records');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/feeding-records">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Livestock</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add Feeding Record
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Feeding Record" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Feeding Record Information</CardTitle>
                    <CardDescription>
                        Record animal feeding schedule and nutrition details
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="animal_id">Animal (Optional)</Label>
                                <Select
                                    value={data.animal_id || undefined}
                                    onValueChange={(value) => setData('animal_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select animal (or leave blank for group feeding)" />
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
                                <Label htmlFor="feeding_group">Feeding Group</Label>
                                <Input
                                    id="feeding_group"
                                    value={data.feeding_group}
                                    onChange={(e) => setData('feeding_group', e.target.value)}
                                    placeholder="Group name (if group feeding)"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="feeding_date">Feeding Date *</Label>
                                <Input
                                    id="feeding_date"
                                    type="date"
                                    value={data.feeding_date}
                                    onChange={(e) => setData('feeding_date', e.target.value)}
                                    required
                                />
                                {errors.feeding_date && (
                                    <p className="text-sm text-red-600">{errors.feeding_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="feeding_time">Feeding Time</Label>
                                <Input
                                    id="feeding_time"
                                    type="time"
                                    value={data.feeding_time}
                                    onChange={(e) => setData('feeding_time', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="feed_type">Feed Type *</Label>
                                <Input
                                    id="feed_type"
                                    value={data.feed_type}
                                    onChange={(e) => setData('feed_type', e.target.value)}
                                    placeholder="Hay, grain, pellets, etc."
                                    required
                                />
                                {errors.feed_type && (
                                    <p className="text-sm text-red-600">{errors.feed_type}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="quantity">Quantity *</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="quantity"
                                        type="number"
                                        step="0.01"
                                        value={data.quantity}
                                        onChange={(e) => setData('quantity', e.target.value)}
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
                                            <SelectItem value="g">g</SelectItem>
                                            <SelectItem value="liters">liters</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                {errors.quantity && (
                                    <p className="text-sm text-red-600">{errors.quantity}</p>
                                )}
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="supplements">Supplements</Label>
                                <textarea
                                    id="supplements"
                                    value={data.supplements}
                                    onChange={(e) => setData('supplements', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Supplements added..."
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
                            <Link href="/feeding-records">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Feeding Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

