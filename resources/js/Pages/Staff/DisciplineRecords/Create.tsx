import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { ArrowLeft } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface Props {
    staff: Staff[];
}

export default function Create({ staff = [] }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        staff_id: '',
        incident_date: new Date().toISOString().split('T')[0],
        incident_description: '',
        disciplinary_action: '',
        severity: 'verbal_warning',
        outcome: '',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/discipline-records');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/discipline-records">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Create Discipline Record
                    </h2>
                </div>
            }
        >
            <Head title="Create Discipline Record" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>New Discipline Record</CardTitle>
                        <CardDescription>Record a disciplinary action or incident</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="staff_id">Employee *</Label>
                                    <Select
                                        value={data.staff_id}
                                        onValueChange={(value) => setData('staff_id', value)}
                                    >
                                        <SelectTrigger id="staff_id">
                                            <SelectValue placeholder="Select employee" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {staff.map((s) => (
                                                <SelectItem key={s.id} value={s.id.toString()}>
                                                    {s.first_name} {s.last_name} ({s.employee_id})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.staff_id && (
                                        <p className="text-sm text-red-600 mt-1">{errors.staff_id}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="incident_date">Incident Date *</Label>
                                    <Input
                                        id="incident_date"
                                        type="date"
                                        value={data.incident_date}
                                        onChange={(e) => setData('incident_date', e.target.value)}
                                    />
                                    {errors.incident_date && (
                                        <p className="text-sm text-red-600 mt-1">{errors.incident_date}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="incident_description">Incident Description *</Label>
                                <Textarea
                                    id="incident_description"
                                    value={data.incident_description}
                                    onChange={(e) => setData('incident_description', e.target.value)}
                                    rows={4}
                                    placeholder="Describe the incident or violation..."
                                />
                                {errors.incident_description && (
                                    <p className="text-sm text-red-600 mt-1">{errors.incident_description}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="disciplinary_action">Disciplinary Action Taken *</Label>
                                    <Textarea
                                        id="disciplinary_action"
                                        value={data.disciplinary_action}
                                        onChange={(e) => setData('disciplinary_action', e.target.value)}
                                        rows={3}
                                        placeholder="Describe the disciplinary action taken..."
                                    />
                                    {errors.disciplinary_action && (
                                        <p className="text-sm text-red-600 mt-1">{errors.disciplinary_action}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="severity">Severity *</Label>
                                    <Select
                                        value={data.severity}
                                        onValueChange={(value) => setData('severity', value)}
                                    >
                                        <SelectTrigger id="severity">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="verbal_warning">Verbal Warning</SelectItem>
                                            <SelectItem value="written_warning">Written Warning</SelectItem>
                                            <SelectItem value="suspension">Suspension</SelectItem>
                                            <SelectItem value="termination">Termination</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.severity && (
                                        <p className="text-sm text-red-600 mt-1">{errors.severity}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="outcome">Outcome</Label>
                                    <Textarea
                                        id="outcome"
                                        value={data.outcome}
                                        onChange={(e) => setData('outcome', e.target.value)}
                                        rows={3}
                                        placeholder="Describe the outcome or resolution..."
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="notes">Notes</Label>
                                    <Textarea
                                        id="notes"
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        rows={3}
                                    />
                                    {errors.notes && (
                                        <p className="text-sm text-red-600 mt-1">{errors.notes}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href="/discipline-records">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Creating...' : 'Create Discipline Record'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

