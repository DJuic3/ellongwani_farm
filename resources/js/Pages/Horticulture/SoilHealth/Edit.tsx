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

interface SoilRecord {
    id: number;
    crop_id: number | null;
    location: string;
    record_date: string;
    ph_level: number;
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    organic_matter: number;
    moisture_content: number;
    fertilizer_applied: string;
    fertilizer_quantity: number;
    fertilizer_unit: string;
    fertilizer_date: string;
    notes: string;
}

interface Props {
    soilRecord: SoilRecord;
    crops: Crop[];
}

export default function Edit({ soilRecord, crops }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        crop_id: soilRecord.crop_id?.toString() || '',
        location: soilRecord.location,
        record_date: soilRecord.record_date,
        ph_level: soilRecord.ph_level?.toString() || '',
        nitrogen: soilRecord.nitrogen?.toString() || '',
        phosphorus: soilRecord.phosphorus?.toString() || '',
        potassium: soilRecord.potassium?.toString() || '',
        organic_matter: soilRecord.organic_matter?.toString() || '',
        moisture_content: soilRecord.moisture_content?.toString() || '',
        fertilizer_applied: soilRecord.fertilizer_applied || '',
        fertilizer_quantity: soilRecord.fertilizer_quantity?.toString() || '',
        fertilizer_unit: soilRecord.fertilizer_unit || 'kg',
        fertilizer_date: soilRecord.fertilizer_date || '',
        notes: soilRecord.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/soil-health/${soilRecord.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/soil-health/${soilRecord.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Soil Health Record
                    </h2>
                </div>
            }
        >
            <Head title="Edit Soil Health Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Soil Health Record Information</CardTitle>
                    <CardDescription>
                        Update the soil health record details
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
                                    required
                                />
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
                                <Label htmlFor="ph_level">pH Level</Label>
                                <Input
                                    id="ph_level"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="14"
                                    value={data.ph_level}
                                    onChange={(e) => setData('ph_level', e.target.value)}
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
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="fertilizer_applied">Fertilizer Applied</Label>
                                <Input
                                    id="fertilizer_applied"
                                    value={data.fertilizer_applied}
                                    onChange={(e) => setData('fertilizer_applied', e.target.value)}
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
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href={`/soil-health/${soilRecord.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Soil Health Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}
