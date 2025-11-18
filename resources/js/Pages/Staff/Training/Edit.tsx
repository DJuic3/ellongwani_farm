import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
}

interface Training {
    id: number;
    staff_id: number;
    training_title: string;
    description?: string;
    training_type: string;
    training_date: string;
    completion_date?: string;
    status: string;
    provider?: string;
    instructor?: string;
    location?: string;
    duration_hours?: number;
    cost?: number;
    currency: string;
    certification_required: string;
    certification_number?: string;
    certification_expiry_date?: string;
    notes?: string;
}

interface Props {
    training: Training;
    staff?: Staff[];
}

export default function Edit({ training, staff = [] }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        staff_id: String(training.staff_id),
        training_title: training.training_title,
        description: training.description || '',
        training_type: training.training_type,
        training_date: training.training_date,
        completion_date: training.completion_date || '',
        status: training.status,
        provider: training.provider || '',
        instructor: training.instructor || '',
        location: training.location || '',
        duration_hours: training.duration_hours ? String(training.duration_hours) : '',
        cost: training.cost ? String(training.cost) : '',
        currency: training.currency,
        certification_required: training.certification_required,
        certification_number: training.certification_number || '',
        certification_expiry_date: training.certification_expiry_date || '',
        notes: training.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/training/${training.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/training/${training.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Training Record
                    </h2>
                </div>
            }
        >
            <Head title="Edit Training Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Training Information</CardTitle>
                    <CardDescription>
                        Update the details for this training record
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="staff_id">Staff Member *</Label>
                                <Select
                                    value={data.staff_id}
                                    onValueChange={(value) => setData('staff_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {staff.map((s) => (
                                            <SelectItem key={s.id} value={String(s.id)}>
                                                {s.first_name} {s.last_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="training_title">Training Title *</Label>
                                <Input
                                    id="training_title"
                                    value={data.training_title}
                                    onChange={(e) => setData('training_title', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="training_type">Training Type *</Label>
                                <Select
                                    value={data.training_type}
                                    onValueChange={(value) => setData('training_type', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="onboarding">Onboarding</SelectItem>
                                        <SelectItem value="safety">Safety</SelectItem>
                                        <SelectItem value="technical">Technical</SelectItem>
                                        <SelectItem value="management">Management</SelectItem>
                                        <SelectItem value="compliance">Compliance</SelectItem>
                                        <SelectItem value="certification">Certification</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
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
                                        <SelectItem value="scheduled">Scheduled</SelectItem>
                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                        <SelectItem value="failed">Failed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="training_date">Training Date *</Label>
                                <Input
                                    id="training_date"
                                    type="date"
                                    value={data.training_date}
                                    onChange={(e) => setData('training_date', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="completion_date">Completion Date</Label>
                                <Input
                                    id="completion_date"
                                    type="date"
                                    value={data.completion_date}
                                    onChange={(e) => setData('completion_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="provider">Provider</Label>
                                <Input
                                    id="provider"
                                    value={data.provider}
                                    onChange={(e) => setData('provider', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="instructor">Instructor</Label>
                                <Input
                                    id="instructor"
                                    value={data.instructor}
                                    onChange={(e) => setData('instructor', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="location">Location</Label>
                                <Input
                                    id="location"
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="duration_hours">Duration (Hours)</Label>
                                <Input
                                    id="duration_hours"
                                    type="number"
                                    value={data.duration_hours}
                                    onChange={(e) => setData('duration_hours', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="cost">Cost</Label>
                                <Input
                                    id="cost"
                                    type="number"
                                    step="0.01"
                                    value={data.cost}
                                    onChange={(e) => setData('cost', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="currency">Currency *</Label>
                                <Select
                                    value={data.currency}
                                    onValueChange={(value) => setData('currency', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="USD">USD</SelectItem>
                                        <SelectItem value="ZAR">ZAR</SelectItem>
                                        <SelectItem value="ZIG">ZIG</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="certification_required">Certification Required *</Label>
                                <Select
                                    value={data.certification_required}
                                    onValueChange={(value) => setData('certification_required', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="yes">Yes</SelectItem>
                                        <SelectItem value="no">No</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {data.certification_required === 'yes' && (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="certification_number">Certification Number</Label>
                                        <Input
                                            id="certification_number"
                                            value={data.certification_number}
                                            onChange={(e) => setData('certification_number', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="certification_expiry_date">Certification Expiry Date</Label>
                                        <Input
                                            id="certification_expiry_date"
                                            type="date"
                                            value={data.certification_expiry_date}
                                            onChange={(e) => setData('certification_expiry_date', e.target.value)}
                                        />
                                    </div>
                                </>
                            )}

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="description">Description</Label>
                                <textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href={`/training/${training.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Training Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

