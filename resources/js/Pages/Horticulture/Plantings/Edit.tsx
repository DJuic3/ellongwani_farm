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
    variety: string;
}

interface Planting {
    id: number;
    crop_id: number;
    planting_date: string;
    expected_harvest_date: string;
    actual_harvest_date: string;
    seed_quantity: number;
    seed_unit: string;
    seed_variety: string;
    planting_method: string;
    spacing: number;
    spacing_unit: string;
    notes: string;
}

interface Props {
    planting: Planting;
    crops: Crop[];
}

export default function Edit({ planting, crops }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        crop_id: planting.crop_id.toString(),
        planting_date: planting.planting_date,
        expected_harvest_date: planting.expected_harvest_date || '',
        actual_harvest_date: planting.actual_harvest_date || '',
        seed_quantity: planting.seed_quantity?.toString() || '',
        seed_unit: planting.seed_unit || 'kg',
        seed_variety: planting.seed_variety || '',
        planting_method: planting.planting_method || '',
        spacing: planting.spacing?.toString() || '',
        spacing_unit: planting.spacing_unit || 'cm',
        notes: planting.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/plantings/${planting.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/plantings/${planting.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Planting Record
                    </h2>
                </div>
            }
        >
            <Head title="Edit Planting Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Planting Record Information</CardTitle>
                    <CardDescription>
                        Update the planting record details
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
                                                {crop.name} {crop.variety && `(${crop.variety})`}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="planting_date">Planting Date *</Label>
                                <Input
                                    id="planting_date"
                                    type="date"
                                    value={data.planting_date}
                                    onChange={(e) => setData('planting_date', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="expected_harvest_date">Expected Harvest Date</Label>
                                <Input
                                    id="expected_harvest_date"
                                    type="date"
                                    value={data.expected_harvest_date}
                                    onChange={(e) => setData('expected_harvest_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="actual_harvest_date">Actual Harvest Date</Label>
                                <Input
                                    id="actual_harvest_date"
                                    type="date"
                                    value={data.actual_harvest_date}
                                    onChange={(e) => setData('actual_harvest_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="seed_quantity">Seed Quantity</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="seed_quantity"
                                        type="number"
                                        step="0.01"
                                        value={data.seed_quantity}
                                        onChange={(e) => setData('seed_quantity', e.target.value)}
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.seed_unit}
                                        onValueChange={(value) => setData('seed_unit', value)}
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
                                <Label htmlFor="seed_variety">Seed Variety</Label>
                                <Input
                                    id="seed_variety"
                                    value={data.seed_variety}
                                    onChange={(e) => setData('seed_variety', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="planting_method">Planting Method</Label>
                                <Input
                                    id="planting_method"
                                    value={data.planting_method}
                                    onChange={(e) => setData('planting_method', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="spacing">Row Spacing</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="spacing"
                                        type="number"
                                        step="0.01"
                                        value={data.spacing}
                                        onChange={(e) => setData('spacing', e.target.value)}
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.spacing_unit}
                                        onValueChange={(value) => setData('spacing_unit', value)}
                                    >
                                        <SelectTrigger className="w-24">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="cm">cm</SelectItem>
                                            <SelectItem value="m">m</SelectItem>
                                            <SelectItem value="inches">inches</SelectItem>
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
                            <Link href={`/plantings/${planting.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Planting Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}
