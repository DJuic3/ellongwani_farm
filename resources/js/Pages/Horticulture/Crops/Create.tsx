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
        name: '',
        variety: '',
        location: '',
        area: '',
        area_unit: 'hectares',
        status: 'planned',
        planting_date: '',
        plant_population: '',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/crops');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/crops">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Horticulture</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add New Crop
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Crop" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Crop Information</CardTitle>
                    <CardDescription>
                        Enter the details for the new crop
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="name">Crop Name *</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g., Corn, Wheat, Tomatoes"
                                    required
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-600">{errors.name}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="variety">Variety</Label>
                                <Input
                                    id="variety"
                                    value={data.variety}
                                    onChange={(e) => setData('variety', e.target.value)}
                                    placeholder="Crop variety"
                                />
                                {errors.variety && (
                                    <p className="text-sm text-red-600">{errors.variety}</p>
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
                                        <SelectItem value="planned">Planned</SelectItem>
                                        <SelectItem value="planted">Planted</SelectItem>
                                        <SelectItem value="growing">Growing</SelectItem>
                                        <SelectItem value="harvested">Harvested</SelectItem>
                                        <SelectItem value="removed">Removed</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.status && (
                                    <p className="text-sm text-red-600">{errors.status}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="planting_date">Planting Date</Label>
                                <Input
                                    id="planting_date"
                                    type="date"
                                    value={data.planting_date}
                                    onChange={(e) => setData('planting_date', e.target.value)}
                                />
                                {errors.planting_date && (
                                    <p className="text-sm text-red-600">{errors.planting_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="plant_population">Plant Population</Label>
                                <Input
                                    id="plant_population"
                                    type="number"
                                    min="0"
                                    value={data.plant_population}
                                    onChange={(e) => setData('plant_population', e.target.value)}
                                    placeholder="Number of plants"
                                />
                                {errors.plant_population && (
                                    <p className="text-sm text-red-600">{errors.plant_population}</p>
                                )}
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="location">Location *</Label>
                                <Input
                                    id="location"
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                    placeholder="Field, greenhouse, etc."
                                    required
                                />
                                {errors.location && (
                                    <p className="text-sm text-red-600">{errors.location}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="area">Area</Label>
                                <Input
                                    id="area"
                                    type="number"
                                    step="0.01"
                                    value={data.area}
                                    onChange={(e) => setData('area', e.target.value)}
                                    placeholder="0.00"
                                />
                                {errors.area && (
                                    <p className="text-sm text-red-600">{errors.area}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="area_unit">Area Unit</Label>
                                <Select
                                    value={data.area_unit}
                                    onValueChange={(value) => setData('area_unit', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="hectares">Hectares</SelectItem>
                                        <SelectItem value="acres">Acres</SelectItem>
                                        <SelectItem value="square_meters">Square Meters</SelectItem>
                                    </SelectContent>
                                </Select>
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
                            <Link href="/crops">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Crop'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

