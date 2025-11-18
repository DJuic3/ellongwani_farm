import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, Clock, User } from 'lucide-react';

interface AttendanceRecord {
    id: number;
    attendance_date: string;
    check_in_time: string;
    check_out_time: string;
    hours_worked: number;
    status: string;
    notes: string;
    staff: { name: string; employee_id: string };
    recordedBy: { name: string } | null;
}

interface Props {
    attendanceRecord: AttendanceRecord;
}

export default function Show({ attendanceRecord }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/attendance">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Attendance Record
                        </h2>
                    </div>
                    <Link href={`/attendance/${attendanceRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Attendance Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Attendance Record Details</CardTitle>
                    <CardDescription>Staff attendance information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <User className="h-4 w-4" />
                                Staff Member
                            </p>
                            <p className="text-lg">
                                {attendanceRecord.staff?.name || attendanceRecord.staff?.employee_id}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Attendance Date
                            </p>
                            <p className="text-lg">{new Date(attendanceRecord.attendance_date).toLocaleDateString()}</p>
                        </div>
                        {attendanceRecord.check_in_time && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Clock className="h-4 w-4" />
                                    Check In Time
                                </p>
                                <p className="text-lg">{attendanceRecord.check_in_time}</p>
                            </div>
                        )}
                        {attendanceRecord.check_out_time && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Check Out Time</p>
                                <p className="text-lg">{attendanceRecord.check_out_time}</p>
                            </div>
                        )}
                        {attendanceRecord.hours_worked && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Hours Worked</p>
                                <p className="text-lg">{attendanceRecord.hours_worked} hours</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                attendanceRecord.status === 'present' 
                                    ? 'bg-green-100 text-green-800'
                                    : attendanceRecord.status === 'absent'
                                    ? 'bg-red-100 text-red-800'
                                    : attendanceRecord.status === 'late'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {attendanceRecord.status}
                            </span>
                        </div>
                        {attendanceRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{attendanceRecord.notes}</p>
                            </div>
                        )}
                        {attendanceRecord.recordedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Recorded By</p>
                                <p className="text-lg">{attendanceRecord.recordedBy.name}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

