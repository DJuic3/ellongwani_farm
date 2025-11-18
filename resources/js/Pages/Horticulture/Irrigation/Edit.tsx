import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Crop {
    id: number;
    name: string;
}

interface IrrigationRecord {
    id: number;
    crop_id: number | null;
    location: string;
    irrigation_date: string;
    irrigation_time: string;
    irrigation_method: string;
    water_amount: number;
    water_unit: string;
    duration_minutes: number;
    irrigation_status: string;
    notes: string;
}

interface Props {
    irrigationRecord: IrrigationRecord;
    crops: Crop[];
}

export default function Edit({ irrigationRecord, crops }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        crop_id: irrigationRecord.crop_id?.toString() || '',
        location: irrigationRecord.location,
        irrigation_date: irrigationRecord.irrigation_date,
        irrigation_time: irrigationRecord.irrigation_time || '',
        irrigation_method: irrigationRecord.irrigation_method,
        water_amount: irrigationRecord.water_amount.toString(),
        water_unit: irrigationRecord.water_unit,
        duration_minutes: irrigationRecord.duration_minutes?.toString() || '',
        irrigation_status: irrigationRecord.irrigation_status,
        notes: irrigationRecord.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/irrigation/${irrigationRecord.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/irrigation/${irrigationRecord.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Irrigation Record
                    </h2>
                </div>
            }
        >
            <Head title="Edit Irrigation Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Irrigation Record Information</CardTitle>
                    <CardDescription>
                        Update the irrigation record details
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
                                <Label htmlFor="irrigation_date">Irrigation Date *</Label>
                                <Input
                                    id="irrigation_date"
                                    type="date"
                                    value={data.irrigation_date}
                                    onChange={(e) => setData('irrigation_date', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="irrigation_time">Irrigation Time</Label>
                                <Input
                                    id="irrigation_time"
                                    type="time"
                                    value={data.irrigation_time}
                                    onChange={(e) => setData('irrigation_time', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="irrigation_method">Irrigation Method *</Label>
                                <Select
                                    value={data.irrigation_method}
                                    onValueChange={(value) => setData('irrigation_method', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="sprinkler">Sprinkler</SelectItem>
                                        <SelectItem value="drip">Drip</SelectItem>
                                        <SelectItem value="flood">Flood</SelectItem>
                                        <SelectItem value="manual">Manual</SelectItem>
                                        <SelectItem value="automated">Automated</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="irrigation_status">Status *</Label>
                                <Select
                                    value={data.irrigation_status}
                                    onValueChange={(value) => setData('irrigation_status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="scheduled">Scheduled</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="skipped">Skipped</SelectItem>
                                        <SelectItem value="failed">Failed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="water_amount">Water Amount *</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="water_amount"
                                        type="number"
                                        step="0.01"
                                        value={data.water_amount}
                                        onChange={(e) => setData('water_amount', e.target.value)}
                                        required
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.water_unit}
                                        onValueChange={(value) => setData('water_unit', value)}
                                    >
                                        <SelectTrigger className="w-32">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="liters">liters</SelectItem>
                                            <SelectItem value="gallons">gallons</SelectItem>
                                            <SelectItem value="m³">m³</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="duration_minutes">Duration (minutes)</Label>
                                <Input
                                    id="duration_minutes"
                                    type="number"
                                    step="0.01"
                                    value={data.duration_minutes}
                                    onChange={(e) => setData('duration_minutes', e.target.value)}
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
                            <Link href={`/irrigation/${irrigationRecord.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Irrigation Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}
