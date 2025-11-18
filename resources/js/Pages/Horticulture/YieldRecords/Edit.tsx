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

interface Planting {
    id: number;
    planting_date: string;
}

interface YieldRecord {
    id: number;
    crop_id: number;
    planting_id: number | null;
    harvest_date: string;
    yield_quantity: number;
    yield_unit: string;
    area_harvested: number;
    area_unit: string;
    quality_grade: string;
    market_price: number;
    currency: string;
    storage_location: string;
    notes: string;
}

interface Props {
    yieldRecord: YieldRecord;
    crops: Crop[];
    plantings: Planting[];
}

export default function Edit({ yieldRecord, crops, plantings }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        crop_id: yieldRecord.crop_id.toString(),
        planting_id: yieldRecord.planting_id?.toString() || '',
        harvest_date: yieldRecord.harvest_date,
        yield_quantity: yieldRecord.yield_quantity.toString(),
        yield_unit: yieldRecord.yield_unit,
        area_harvested: yieldRecord.area_harvested?.toString() || '',
        area_unit: yieldRecord.area_unit || 'hectares',
        quality_grade: yieldRecord.quality_grade || '',
        market_price: yieldRecord.market_price?.toString() || '',
        currency: yieldRecord.currency,
        storage_location: yieldRecord.storage_location || '',
        notes: yieldRecord.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/yield-records/${yieldRecord.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/yield-records/${yieldRecord.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Yield Record
                    </h2>
                </div>
            }
        >
            <Head title="Edit Yield Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Yield Record Information</CardTitle>
                    <CardDescription>
                        Update the yield record details
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="crop_id">Crop *</Label>
                                <Select
                                    value={data.crop_id}
                                    onValueChange={(value) => setData('crop_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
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
                                <Label htmlFor="planting_id">Planting Record (Optional)</Label>
                                <Select
                                    value={data.planting_id || undefined}
                                    onValueChange={(value) => setData('planting_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select planting (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {plantings.map((planting) => (
                                            <SelectItem key={planting.id} value={planting.id.toString()}>
                                                {new Date(planting.planting_date).toLocaleDateString()}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="harvest_date">Harvest Date *</Label>
                                <Input
                                    id="harvest_date"
                                    type="date"
                                    value={data.harvest_date}
                                    onChange={(e) => setData('harvest_date', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="yield_quantity">Yield Quantity *</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="yield_quantity"
                                        type="number"
                                        step="0.01"
                                        value={data.yield_quantity}
                                        onChange={(e) => setData('yield_quantity', e.target.value)}
                                        required
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.yield_unit}
                                        onValueChange={(value) => setData('yield_unit', value)}
                                    >
                                        <SelectTrigger className="w-32">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="kg">kg</SelectItem>
                                            <SelectItem value="tons">tons</SelectItem>
                                            <SelectItem value="lbs">lbs</SelectItem>
                                            <SelectItem value="bushels">bushels</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="area_harvested">Area Harvested</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="area_harvested"
                                        type="number"
                                        step="0.01"
                                        value={data.area_harvested}
                                        onChange={(e) => setData('area_harvested', e.target.value)}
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
                                <Label htmlFor="quality_grade">Quality Grade</Label>
                                <Select
                                    value={data.quality_grade}
                                    onValueChange={(value) => setData('quality_grade', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select grade" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="excellent">Excellent</SelectItem>
                                        <SelectItem value="good">Good</SelectItem>
                                        <SelectItem value="fair">Fair</SelectItem>
                                        <SelectItem value="poor">Poor</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="market_price">Market Price</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="market_price"
                                        type="number"
                                        step="0.01"
                                        value={data.market_price}
                                        onChange={(e) => setData('market_price', e.target.value)}
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.currency}
                                        onValueChange={(value) => setData('currency', value)}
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
                                <Label htmlFor="storage_location">Storage Location</Label>
                                <Input
                                    id="storage_location"
                                    value={data.storage_location}
                                    onChange={(e) => setData('storage_location', e.target.value)}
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
                            <Link href={`/yield-records/${yieldRecord.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Yield Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

