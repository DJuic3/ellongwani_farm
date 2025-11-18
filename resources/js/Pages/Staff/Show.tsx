import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Calendar, Mail, Phone, MapPin } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Position {
    id: number;
    name: string;
}

interface Department {
    id: number;
    name: string;
}

interface Farm {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
}

interface User {
    id: number;
    name: string;
    email: string;
    roles?: Role[];
}

interface Staff {
    id: number;
    employee_id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    address: string;
    date_of_birth: string;
    hire_date: string;
    employment_type: string;
    position?: Position;
    department?: Department;
    farm?: Farm;
    user?: User;
    wage_type: string;
    wage_amount: number;
    currency: string;
    status: string;
    notes: string;
    attendance_records?: Array<any>;
    leave_records?: Array<any>;
}

interface Props {
    staff: Staff;
}

export default function Show({ staff }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/staff">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {staff.first_name} {staff.last_name}
                        </h2>
                    </div>
                    <Link href={`/staff/${staff.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Staff: ${staff.first_name} ${staff.last_name}`} />

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Staff Details</CardTitle>
                        <CardDescription>Basic information about the staff member</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employee ID</p>
                                <p className="text-lg font-semibold">{staff.employee_id || '-'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Full Name</p>
                                <p className="text-lg">{staff.first_name} {staff.last_name}</p>
                            </div>
                            {staff.farm && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Farm</p>
                                    <p className="text-lg font-semibold">{staff.farm.name}</p>
                                </div>
                            )}
                            {staff.user && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">User Account</p>
                                    <p className="text-lg">{staff.user.email}</p>
                                    {staff.user.roles && staff.user.roles.length > 0 && (
                                        <div className="mt-1">
                                            <p className="text-sm font-medium text-muted-foreground">Role(s)</p>
                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {staff.user.roles.map((role) => (
                                                    <span
                                                        key={role.id}
                                                        className="px-2 py-1 text-xs rounded bg-blue-100 text-blue-800 capitalize"
                                                    >
                                                        {role.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                            {staff.email && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Mail className="h-4 w-4" />
                                        Email
                                    </p>
                                    <p className="text-lg">{staff.email}</p>
                                </div>
                            )}
                            {staff.phone && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Phone className="h-4 w-4" />
                                        Phone
                                    </p>
                                    <p className="text-lg">{staff.phone}</p>
                                </div>
                            )}
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Hire Date
                                </p>
                                <p className="text-lg">{new Date(staff.hire_date).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Position</p>
                                <p className="text-lg">{staff.position?.name || '-'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Department</p>
                                <p className="text-lg">{staff.department?.name || '-'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employment Type</p>
                                <p className="text-lg capitalize">{staff.employment_type}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Wage Type</p>
                                <p className="text-lg capitalize">{staff.wage_type}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Wage Amount</p>
                                <p className="text-lg">{staff.currency} {staff.wage_amount.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <span className={`inline-block px-2 py-1 text-xs rounded ${
                                    staff.status === 'active' 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-gray-100 text-gray-800'
                                }`}>
                                    {staff.status}
                                </span>
                            </div>
                            {staff.address && (
                                <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <MapPin className="h-4 w-4" />
                                        Address
                                    </p>
                                    <p className="text-lg">{staff.address}</p>
                                </div>
                            )}
                            {staff.notes && (
                                <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                    <p className="text-lg">{staff.notes}</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {staff.attendance_records && staff.attendance_records.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Attendance</CardTitle>
                            <CardDescription>Latest attendance records</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Check In</TableHead>
                                        <TableHead>Check Out</TableHead>
                                        <TableHead>Hours</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {staff.attendance_records.map((record: any) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.attendance_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.check_in_time || '-'}</TableCell>
                                            <TableCell>{record.check_out_time || '-'}</TableCell>
                                            <TableCell>{record.hours_worked || '-'}</TableCell>
                                            <TableCell>
                                                <span className="px-2 py-1 text-xs rounded bg-gray-100 text-gray-800 capitalize">
                                                    {record.status}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

                {staff.leave_records && staff.leave_records.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Leave Records</CardTitle>
                            <CardDescription>Latest leave requests</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Start Date</TableHead>
                                        <TableHead>End Date</TableHead>
                                        <TableHead>Days</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {staff.leave_records.map((record: any) => (
                                        <TableRow key={record.id}>
                                            <TableCell className="capitalize">{record.leave_type}</TableCell>
                                            <TableCell>{new Date(record.start_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{new Date(record.end_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.days_requested}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    record.status === 'approved' 
                                                        ? 'bg-green-100 text-green-800'
                                                        : record.status === 'rejected'
                                                        ? 'bg-red-100 text-red-800'
                                                        : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {record.status}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

