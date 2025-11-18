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
    name: string;
    employee_id: string;
}

interface Props {
    staff: Staff[];
}

export default function Create({ staff }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        staff_id: '',
        attendance_date: new Date().toISOString().split('T')[0],
        check_in_time: '',
        check_out_time: '',
        hours_worked: '',
        status: 'present',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/attendance');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/attendance">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Staff</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add Attendance Record
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Attendance Record" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Attendance Record Information</CardTitle>
                    <CardDescription>
                        Record staff attendance and hours worked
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
                                        <SelectValue placeholder="Select staff member" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {staff.map((member) => (
                                            <SelectItem key={member.id} value={member.id.toString()}>
                                                {member.name || member.employee_id}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.staff_id && (
                                    <p className="text-sm text-red-600">{errors.staff_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="attendance_date">Attendance Date *</Label>
                                <Input
                                    id="attendance_date"
                                    type="date"
                                    value={data.attendance_date}
                                    onChange={(e) => setData('attendance_date', e.target.value)}
                                    required
                                />
                                {errors.attendance_date && (
                                    <p className="text-sm text-red-600">{errors.attendance_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="check_in_time">Check In Time</Label>
                                <Input
                                    id="check_in_time"
                                    type="time"
                                    value={data.check_in_time}
                                    onChange={(e) => setData('check_in_time', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="check_out_time">Check Out Time</Label>
                                <Input
                                    id="check_out_time"
                                    type="time"
                                    value={data.check_out_time}
                                    onChange={(e) => setData('check_out_time', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="hours_worked">Hours Worked</Label>
                                <Input
                                    id="hours_worked"
                                    type="number"
                                    step="0.01"
                                    value={data.hours_worked}
                                    onChange={(e) => setData('hours_worked', e.target.value)}
                                    placeholder="0.00"
                                />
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
                                        <SelectItem value="present">Present</SelectItem>
                                        <SelectItem value="absent">Absent</SelectItem>
                                        <SelectItem value="late">Late</SelectItem>
                                        <SelectItem value="half_day">Half Day</SelectItem>
                                    </SelectContent>
                                </Select>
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
                            <Link href="/attendance">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Attendance Record'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

