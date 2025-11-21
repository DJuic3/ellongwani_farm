import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { ArrowLeft } from 'lucide-react';

interface DisciplineRecord {
    id: number;
    incident_date: string;
    incident_description: string;
    disciplinary_action: string;
    severity: string;
    outcome?: string;
    notes?: string;
}

interface Props {
    disciplineRecord: DisciplineRecord;
}

export default function Edit({ disciplineRecord }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        incident_date: disciplineRecord.incident_date,
        incident_description: disciplineRecord.incident_description,
        disciplinary_action: disciplineRecord.disciplinary_action,
        severity: disciplineRecord.severity,
        outcome: disciplineRecord.outcome || '',
        notes: disciplineRecord.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/discipline-records/${disciplineRecord.id}`);
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/discipline-records/${disciplineRecord.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Edit Discipline Record
                    </h2>
                </div>
            }
        >
            <Head title="Edit Discipline Record" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle>Update Discipline Record</CardTitle>
                        <CardDescription>Modify disciplinary action details</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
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

                            <div>
                                <Label htmlFor="incident_description">Incident Description *</Label>
                                <Textarea
                                    id="incident_description"
                                    value={data.incident_description}
                                    onChange={(e) => setData('incident_description', e.target.value)}
                                    rows={4}
                                />
                                {errors.incident_description && (
                                    <p className="text-sm text-red-600 mt-1">{errors.incident_description}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="disciplinary_action">Disciplinary Action Taken *</Label>
                                <Textarea
                                    id="disciplinary_action"
                                    value={data.disciplinary_action}
                                    onChange={(e) => setData('disciplinary_action', e.target.value)}
                                    rows={3}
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

                            <div>
                                <Label htmlFor="outcome">Outcome</Label>
                                <Textarea
                                    id="outcome"
                                    value={data.outcome}
                                    onChange={(e) => setData('outcome', e.target.value)}
                                    rows={3}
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
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href={`/discipline-records/${disciplineRecord.id}`}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Updating...' : 'Update Discipline Record'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

