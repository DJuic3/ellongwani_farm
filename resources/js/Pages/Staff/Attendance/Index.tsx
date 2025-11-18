import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface AttendanceRecord {
    id: number;
    attendance_date: string;
    check_in_time: string;
    check_out_time: string;
    hours_worked: number;
    status: string;
    staff: { name: string; employee_id: string };
}

interface Props {
    attendanceRecords?: PaginatedData<AttendanceRecord>;
    noFarm?: boolean;
}

export default function Index({ attendanceRecords, noFarm }: Props) {
    // Provide default empty paginated data if attendanceRecords is undefined
    const attendanceData = attendanceRecords || { data: [], links: [], from: 0, to: 0, total: 0 };
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this attendance record?')) {
            router.delete(`/attendance/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Attendance Records
                    </h2>
                    <Link href="/attendance/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Attendance Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Attendance Records" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view attendance records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Attendance Records</CardTitle>
                        <CardDescription>
                            Track staff attendance and hours worked
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Staff</TableHead>
                                    <TableHead>Check In</TableHead>
                                    <TableHead>Check Out</TableHead>
                                    <TableHead>Hours</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {attendanceData.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No attendance records found. Create your first record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    attendanceData.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.attendance_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.staff?.name || record.staff?.employee_id}</TableCell>
                                            <TableCell>{record.check_in_time || '-'}</TableCell>
                                            <TableCell>{record.check_out_time || '-'}</TableCell>
                                            <TableCell>{record.hours_worked || '-'}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    record.status === 'present' 
                                                        ? 'bg-green-100 text-green-800'
                                                        : record.status === 'absent'
                                                        ? 'bg-red-100 text-red-800'
                                                        : record.status === 'late'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {record.status}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/attendance/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/attendance/${record.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => handleDelete(record.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-red-600" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>

                        {attendanceData.links && attendanceData.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {attendanceData.from} to {attendanceData.to} of {attendanceData.total} records
                                </div>
                                <div className="flex gap-2">
                                    {attendanceData.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-3 py-2 rounded ${
                                                link.active
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background border hover:bg-accent'
                                            } ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </AuthenticatedLayout>
    );
}

