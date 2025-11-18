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
        ph_level: '',
        nitrogen: '',
        phosphorus: '',
        potassium: '',
        organic_matter: '',
        moisture_content: '',
        fertilizer_applied: '',
        fertilizer_quantity: '',
        fertilizer_unit: 'kg',
        fertilizer_date: '',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/soil-health');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/soil-health">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Horticulture</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add Soil Health Record
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Soil Health Record" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Soil Health Record Information</CardTitle>
                    <CardDescription>
                        Record soil health and nutrient analysis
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
                                <Label htmlFor="ph_level">pH Level</Label>
                                <Input
                                    id="ph_level"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="14"
                                    value={data.ph_level}
                                    onChange={(e) => setData('ph_level', e.target.value)}
                                    placeholder="0.00 - 14.00"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="nitrogen">Nitrogen (ppm)</Label>
                                <Input
                                    id="nitrogen"
                                    type="number"
                                    step="0.01"
                                    value={data.nitrogen}
                                    onChange={(e) => setData('nitrogen', e.target.value)}
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="phosphorus">Phosphorus (ppm)</Label>
                                <Input
                                    id="phosphorus"
                                    type="number"
                                    step="0.01"
                                    value={data.phosphorus}
                                    onChange={(e) => setData('phosphorus', e.target.value)}
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="potassium">Potassium (ppm)</Label>
                                <Input
                                    id="potassium"
                                    type="number"
                                    step="0.01"
                                    value={data.potassium}
                                    onChange={(e) => setData('potassium', e.target.value)}
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="organic_matter">Organic Matter (%)</Label>
                                <Input
                                    id="organic_matter"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="100"
                                    value={data.organic_matter}
                                    onChange={(e) => setData('organic_matter', e.target.value)}
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="moisture_content">Moisture Content (%)</Label>
                                <Input
                                    id="moisture_content"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="100"
                                    value={data.moisture_content}
                                    onChange={(e) => setData('moisture_content', e.target.value)}
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="fertilizer_applied">Fertilizer Applied</Label>
                                <Input
                                    id="fertilizer_applied"
                                    value={data.fertilizer_applied}
                                    onChange={(e) => setData('fertilizer_applied', e.target.value)}
                                    placeholder="Fertilizer name/type"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="fertilizer_quantity">Fertilizer Quantity</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="fertilizer_quantity"
                                        type="number"
                                        step="0.01"
                                        value={data.fertilizer_quantity}
                                        onChange={(e) => setData('fertilizer_quantity', e.target.value)}
                                        placeholder="0.00"
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.fertilizer_unit}
                                        onValueChange={(value) => setData('fertilizer_unit', value)}
                                    >
                                        <SelectTrigger className="w-24">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="kg">kg</SelectItem>
                                            <SelectItem value="g">g</SelectItem>
                                            <SelectItem value="lbs">lbs</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="fertilizer_date">Fertilizer Date</Label>
                                <Input
                                    id="fertilizer_date"
                                    type="date"
                                    value={data.fertilizer_date}
                                    onChange={(e) => setData('fertilizer_date', e.target.value)}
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
                            <Link href="/soil-health">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Soil Health Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
