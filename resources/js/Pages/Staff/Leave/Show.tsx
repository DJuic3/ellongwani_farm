import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, User } from 'lucide-react';

interface LeaveRecord {
    id: number;
    leave_type: string;
    start_date: string;
    end_date: string;
    days_requested: number;
    reason: string;
    status: string;
    notes: string;
    staff: { name: string; employee_id: string };
    approvedBy: { name: string } | null;
}

interface Props {
    leaveRecord: LeaveRecord;
}

export default function Show({ leaveRecord }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/leave">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Leave Record
                        </h2>
                    </div>
                    <Link href={`/leave/${leaveRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Leave Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Leave Record Details</CardTitle>
                    <CardDescription>Staff leave request information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <User className="h-4 w-4" />
                                Staff Member
                            </p>
                            <p className="text-lg">
                                {leaveRecord.staff?.name || leaveRecord.staff?.employee_id}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Leave Type</p>
                            <p className="text-lg capitalize">
                                {leaveRecord.leave_type.replace('_', ' ')}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Start Date
                            </p>
                            <p className="text-lg">{new Date(leaveRecord.start_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">End Date</p>
                            <p className="text-lg">{new Date(leaveRecord.end_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Days Requested</p>
                            <p className="text-lg">{leaveRecord.days_requested} days</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                leaveRecord.status === 'approved' 
                                    ? 'bg-green-100 text-green-800'
                                    : leaveRecord.status === 'pending'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : leaveRecord.status === 'rejected'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {leaveRecord.status}
                            </span>
                        </div>
                        {leaveRecord.reason && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Reason</p>
                                <p className="text-lg">{leaveRecord.reason}</p>
                            </div>
                        )}
                        {leaveRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{leaveRecord.notes}</p>
                            </div>
                        )}
                        {leaveRecord.approvedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Approved By</p>
                                <p className="text-lg">{leaveRecord.approvedBy.name}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

