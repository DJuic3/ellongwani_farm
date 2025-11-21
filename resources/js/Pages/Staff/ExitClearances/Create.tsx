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
        exit_date: new Date().toISOString().split('T')[0],
        exit_type: 'resignation',
        reason: '',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/exit-clearances');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/exit-clearances">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Initiate Exit Clearance
                    </h2>
                </div>
            }
        >
            <Head title="Initiate Exit Clearance" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>New Exit Clearance</CardTitle>
                        <CardDescription>Initiate the exit process for an employee</CardDescription>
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
                                    <Label htmlFor="exit_date">Exit Date *</Label>
                                    <Input
                                        id="exit_date"
                                        type="date"
                                        value={data.exit_date}
                                        onChange={(e) => setData('exit_date', e.target.value)}
                                    />
                                    {errors.exit_date && (
                                        <p className="text-sm text-red-600 mt-1">{errors.exit_date}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="exit_type">Exit Type *</Label>
                                <Select
                                    value={data.exit_type}
                                    onValueChange={(value) => setData('exit_type', value)}
                                >
                                    <SelectTrigger id="exit_type">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="resignation">Resignation</SelectItem>
                                        <SelectItem value="termination">Termination</SelectItem>
                                        <SelectItem value="retirement">Retirement</SelectItem>
                                        <SelectItem value="end_of_contract">End of Contract</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.exit_type && (
                                    <p className="text-sm text-red-600 mt-1">{errors.exit_type}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="reason">Reason</Label>
                                <Textarea
                                    id="reason"
                                    value={data.reason}
                                    onChange={(e) => setData('reason', e.target.value)}
                                    rows={3}
                                    placeholder="Reason for exit..."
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

                            <div className="flex justify-end gap-4">
                                <Link href="/exit-clearances">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Initiating...' : 'Initiate Exit Clearance'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

