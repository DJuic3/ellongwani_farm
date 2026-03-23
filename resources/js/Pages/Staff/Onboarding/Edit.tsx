import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { Checkbox } from '@/Components/ui/checkbox';
import { ArrowLeft } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface OnboardingRecord {
    id: number;
    staff_id: number;
    assigned_to?: number | null;
    step: string;
    status: string;
    orientation_completed: boolean;
    documents_completed: boolean;
    equipment_completed: boolean;
    training_completed: boolean;
    completion_completed: boolean;
    notes?: string;
    staff?: Staff;
}

interface Props {
    onboarding: OnboardingRecord;
    staff: Staff[];
    users: Array<{ id: number; name: string; email: string }>;
}

export default function Edit({ onboarding, staff = [], users = [] }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        step: onboarding.step,
        status: onboarding.status,
        orientation_completed: onboarding.orientation_completed,
        documents_completed: onboarding.documents_completed,
        equipment_completed: onboarding.equipment_completed,
        training_completed: onboarding.training_completed,
        completion_completed: onboarding.completion_completed,
        assigned_to: onboarding.assigned_to ? String(onboarding.assigned_to) : '',
        notes: onboarding.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/onboarding/${onboarding.id}`);
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/onboarding/${onboarding.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Edit Onboarding Record
                    </h2>
                </div>
            }
        >
            <Head title="Edit Onboarding Record" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle>Update Onboarding Record</CardTitle>
                        <CardDescription>
                            {onboarding.staff 
                                ? `${onboarding.staff.first_name} ${onboarding.staff.last_name}`
                                : 'Employee Onboarding'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <Label htmlFor="step">Current Step *</Label>
                                <Select
                                    value={data.step}
                                    onValueChange={(value) => setData('step', value)}
                                >
                                    <SelectTrigger id="step">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="orientation">Orientation</SelectItem>
                                        <SelectItem value="documents">Documents</SelectItem>
                                        <SelectItem value="equipment">Equipment</SelectItem>
                                        <SelectItem value="training">Training</SelectItem>
                                        <SelectItem value="completion">Completion</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.step && (
                                    <p className="text-sm text-red-600 mt-1">{errors.step}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="status">Status *</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) => setData('status', value)}
                                >
                                    <SelectTrigger id="status">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="on_hold">On Hold</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.status && (
                                    <p className="text-sm text-red-600 mt-1">{errors.status}</p>
                                )}
                            </div>

                            <div className="space-y-3">
                                <Label>Completion Status</Label>
                                <div className="space-y-2">
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="orientation_completed"
                                            checked={data.orientation_completed}
                                            onCheckedChange={(checked) => setData('orientation_completed', checked === true)}
                                        />
                                        <Label htmlFor="orientation_completed" className="font-normal">
                                            Orientation Completed
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="documents_completed"
                                            checked={data.documents_completed}
                                            onCheckedChange={(checked) => setData('documents_completed', checked === true)}
                                        />
                                        <Label htmlFor="documents_completed" className="font-normal">
                                            Documents Completed
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="equipment_completed"
                                            checked={data.equipment_completed}
                                            onCheckedChange={(checked) => setData('equipment_completed', checked === true)}
                                        />
                                        <Label htmlFor="equipment_completed" className="font-normal">
                                            Equipment Completed
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="training_completed"
                                            checked={data.training_completed}
                                            onCheckedChange={(checked) => setData('training_completed', checked === true)}
                                        />
                                        <Label htmlFor="training_completed" className="font-normal">
                                            Training Completed
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="completion_completed"
                                            checked={data.completion_completed}
                                            onCheckedChange={(checked) => setData('completion_completed', checked === true)}
                                        />
                                        <Label htmlFor="completion_completed" className="font-normal">
                                            Completion Completed
                                        </Label>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="assigned_to">Assigned To</Label>
                                <Select
                                    value={data.assigned_to || 'none'}
                                    onValueChange={(value) => setData('assigned_to', value === 'none' ? '' : value)}
                                >
                                    <SelectTrigger id="assigned_to">
                                        <SelectValue placeholder="Select a user (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Unassigned</SelectItem>
                                        {users.map((user) => (
                                            <SelectItem key={user.id} value={String(user.id)}>
                                                {user.name} ({user.email})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.assigned_to && (
                                    <p className="text-sm text-red-600 mt-1">{errors.assigned_to}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    rows={4}
                                />
                                {errors.notes && (
                                    <p className="text-sm text-red-600 mt-1">{errors.notes}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href={`/onboarding/${onboarding.id}`}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Updating...' : 'Update Onboarding Record'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

