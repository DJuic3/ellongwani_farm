import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { ArrowLeft, Edit, Calendar, Mail, Phone, MapPin, User, Building2, Briefcase, DollarSign, Clock, Award, FileText, CheckCircle, XCircle, AlertCircle, CreditCard } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Textarea } from '@/Components/ui/textarea';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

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
    idnumber?: string;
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
    const page = usePage<any>();
    const [emailDialogOpen, setEmailDialogOpen] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        subject: '',
        message: '',
        email: '',
    });

    useEffect(() => {
        const flashSuccess = page.props.flash?.success;
        const flashError = page.props.flash?.error;
        const emailError = page.props.errors?.email;

        if (flashSuccess) {
            toast.success(flashSuccess);
        }
        if (flashError) {
            toast.error(flashError);
        }
        if (emailError) {
            toast.error(emailError);
        }
    }, [page.props.flash?.success, page.props.flash?.error, page.props.errors?.email]);

    const formatDate = (date: string | null | undefined) => {
        if (!date) return '—';
        return new Date(date).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    };

    const calculateTenure = () => {
        if (!staff.hire_date) return '—';
        const hireDate = new Date(staff.hire_date);
        const now = new Date();
        const years = now.getFullYear() - hireDate.getFullYear();
        const months = now.getMonth() - hireDate.getMonth();
        if (years > 0) {
            return `${years} year${years > 1 ? 's' : ''} ${months > 0 ? `${months} month${months > 1 ? 's' : ''}` : ''}`;
        }
        return `${months} month${months > 1 ? 's' : ''}`;
    };

    const handleSendEmail = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post(route('staff.send-email', { staff: staff.id }), {
            preserveScroll: true,
            onSuccess: () => {
                setEmailDialogOpen(false);
                reset();
            },
            onError: (submitErrors) => {
                const message = submitErrors.email || submitErrors.message || 'Failed to send email.';
                toast.error(message);
            },
        });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/staff">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <p className="text-xs uppercase tracking-wide text-gray-500">Employee Profile</p>
                            <h2 className="text-xl font-semibold leading-tight text-gray-900">
                                {staff.first_name} {staff.last_name}
                            </h2>
                        </div>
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

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Hero Card */}
                <Card className="border-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white shadow-xl">
                    <CardContent className="flex flex-col gap-4 p-6">
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 text-3xl font-semibold">
                                {staff.first_name?.charAt(0)}{staff.last_name?.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm uppercase tracking-wide text-white/80">Employee</p>
                                <h3 className="text-3xl font-semibold">{staff.first_name} {staff.last_name}</h3>
                                <p className="text-sm text-white/80 mt-1">{staff.employee_id || 'No ID'}</p>
                            </div>
                            <div className="ml-auto">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setEmailDialogOpen(true)}
                                    disabled={!staff.email}
                                    title={!staff.email ? 'No email available for this staff member' : undefined}
                                >
                                    <Mail className="h-4 w-4 mr-2" />
                                    Send Email
                                </Button>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 text-sm">
                            <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                                {staff.status === 'active' ? 'Active' : staff.status}
                            </Badge>
                            {staff.position && (
                                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                                    {staff.position.name}
                                </Badge>
                            )}
                            {staff.department && (
                                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                                    {staff.department.name}
                                </Badge>
                            )}
                            <Badge variant="secondary" className="bg-white/20 text-white border-white/30 capitalize">
                                {staff.employment_type?.replace('_', ' ')}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Stats */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Hire Date</CardDescription>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-blue-600" />
                                {formatDate(staff.hire_date)}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-gray-500">
                            Tenure: {calculateTenure()}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Wage</CardDescription>
                            <CardTitle className="text-xl flex items-center gap-2 text-emerald-600">
                                <DollarSign className="h-5 w-5" />
                                {staff.currency} {staff.wage_amount?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-gray-500 capitalize">
                            {staff.wage_type?.replace('_', ' ')} basis
                        </CardContent>
                    </Card>

                    {staff.farm && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardDescription>Assigned Farm</CardDescription>
                                <CardTitle className="text-xl flex items-center gap-2 text-indigo-600">
                                    <Building2 className="h-5 w-5" />
                                    {staff.farm.name}
                                </CardTitle>
                        </CardHeader>
                    </Card>
                    )}

                    {staff.user && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardDescription>User Account</CardDescription>
                                <CardTitle className="text-xl flex items-center gap-2 text-purple-600">
                                    <User className="h-5 w-5" />
                                    {staff.user.email}
                                </CardTitle>
                            </CardHeader>
                            {staff.user.roles && staff.user.roles.length > 0 && (
                                <CardContent className="flex flex-wrap gap-1 mt-2">
                                    {staff.user.roles.map((role) => (
                                        <Badge key={role.id} variant="outline" className="text-xs">
                                            {role.name}
                                        </Badge>
                                    ))}
                                </CardContent>
                            )}
                        </Card>
                    )}
                </div>

                {/* Contact Information */}
                <div className="grid gap-4 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Mail className="h-5 w-5" />
                                Contact Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {staff.idnumber && (
                                <div className="flex items-start gap-3">
                                    <CreditCard className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">ID Number</p>
                                        <p className="text-base font-mono">{staff.idnumber}</p>
                                    </div>
                                </div>
                            )}
                            {staff.email && (
                                <div className="flex items-start gap-3">
                                    <Mail className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Email</p>
                                        <p className="text-base">{staff.email}</p>
                                    </div>
                                </div>
                            )}
                            {staff.phone && (
                                <div className="flex items-start gap-3">
                                    <Phone className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Phone</p>
                                        <p className="text-base">{staff.phone}</p>
                                    </div>
                                </div>
                            )}
                            {staff.address && (
                                <div className="flex items-start gap-3">
                                    <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Address</p>
                                        <p className="text-base">{staff.address}</p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Briefcase className="h-5 w-5" />
                                Employment Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Award className="h-5 w-5 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Position</p>
                                    <p className="text-base font-semibold">{staff.position?.name || '—'}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Building2 className="h-5 w-5 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Department</p>
                                    <p className="text-base font-semibold">{staff.department?.name || '—'}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Employment Type</p>
                                    <p className="text-base capitalize">{staff.employment_type?.replace('_', ' ') || '—'}</p>
                                </div>
                            </div>
                            {staff.date_of_birth && (
                                <div className="flex items-start gap-3">
                                    <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Date of Birth</p>
                                        <p className="text-base">{formatDate(staff.date_of_birth)}</p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Notes */}
                {staff.notes && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Notes
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-gray-700 whitespace-pre-wrap">{staff.notes}</p>
                        </CardContent>
                    </Card>
                )}

                {/* Attendance Records */}
                {staff.attendance_records && staff.attendance_records.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CheckCircle className="h-5 w-5" />
                                Recent Attendance
                            </CardTitle>
                            <CardDescription>Latest attendance records for this employee</CardDescription>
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
                                            <TableCell className="font-medium">
                                                {new Date(record.attendance_date).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </TableCell>
                                            <TableCell>{record.check_in_time || '—'}</TableCell>
                                            <TableCell>{record.check_out_time || '—'}</TableCell>
                                            <TableCell>{record.hours_worked ? `${record.hours_worked}h` : '—'}</TableCell>
                                            <TableCell>
                                                <Badge 
                                                    variant={record.status === 'present' ? 'secondary' : 'outline'}
                                                    className={record.status === 'present' ? 'bg-green-100 text-green-800' : ''}
                                                >
                                                    {record.status || '—'}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

                {/* Leave Records */}
                {staff.leave_records && staff.leave_records.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Recent Leave Records
                            </CardTitle>
                            <CardDescription>Latest leave requests and approvals</CardDescription>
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
                                            <TableCell className="font-medium capitalize">
                                                {record.leave_type?.replace('_', ' ') || '—'}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(record.start_date).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(record.end_date).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </TableCell>
                                            <TableCell>{record.days_requested || '—'}</TableCell>
                                            <TableCell>
                                                {record.status === 'approved' ? (
                                                    <Badge className="bg-green-100 text-green-800">
                                                        <CheckCircle className="h-3 w-3 mr-1" />
                                                        Approved
                                                    </Badge>
                                                ) : record.status === 'rejected' ? (
                                                    <Badge className="bg-red-100 text-red-800">
                                                        <XCircle className="h-3 w-3 mr-1" />
                                                        Rejected
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-yellow-100 text-yellow-800">
                                                        <AlertCircle className="h-3 w-3 mr-1" />
                                                        Pending
                                                    </Badge>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}
            </div>

            <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Send Email</DialogTitle>
                        <DialogDescription>
                            Send an email to {staff.first_name} {staff.last_name} ({staff.email || 'No email'}).
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSendEmail} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="subject">Subject</Label>
                            <Input
                                id="subject"
                                value={data.subject}
                                onChange={(e) => setData('subject', e.target.value)}
                                placeholder="Email subject"
                                required
                            />
                            {errors.subject && <p className="text-sm text-red-600">{errors.subject}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="message">Message</Label>
                            <Textarea
                                id="message"
                                value={data.message}
                                onChange={(e) => setData('message', e.target.value)}
                                placeholder="Type your message..."
                                rows={8}
                                required
                            />
                            {errors.message && <p className="text-sm text-red-600">{errors.message}</p>}
                            {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEmailDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing || !staff.email}>
                                {processing ? 'Sending...' : 'Send Email'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AuthenticatedLayout>
    );
}

