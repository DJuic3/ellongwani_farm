import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Calendar, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { PaginatedData } from '@/types';

interface LeaveRecord {
    id: number;
    leave_type: string;
    start_date: string;
    end_date: string;
    days_requested: number;
    status: string;
    staff: { name: string; employee_id: string };
}

interface Stats {
    total_records: number;
    pending: number;
    approved: number;
    rejected: number;
    by_type: Record<string, number>;
}

interface Props {
    leaveRecords?: PaginatedData<LeaveRecord>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ leaveRecords, stats, noFarm }: Props) {
    const leaveData = leaveRecords || { data: [], links: [], from: 0, to: 0, total: 0 };
    
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this leave record?')) {
            router.delete(`/leave/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Staff</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Leave Records
                        </h2>
                    </div>
                    <Link href="/leave/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Leave Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Leave Records" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view leave records.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Total Records</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Calendar className="h-6 w-6" />
                                        {stats.total_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-yellow-500 via-amber-500 to-orange-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-yellow-100">Pending</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Clock className="h-6 w-6" />
                                        {stats.pending || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Approved</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <CheckCircle className="h-6 w-6" />
                                        {stats.approved || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-red-500 via-red-600 to-rose-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-red-100">Rejected</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <XCircle className="h-6 w-6" />
                                        {stats.rejected || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-purple-500 via-purple-600 to-violet-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-purple-100">Leave Types</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <AlertCircle className="h-6 w-6" />
                                        {Object.keys(stats.by_type || {}).length}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Leave Records</CardTitle>
                            <CardDescription>
                                Manage staff leave requests and approvals
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Staff</TableHead>
                                        <TableHead>Leave Type</TableHead>
                                        <TableHead>Start Date</TableHead>
                                        <TableHead>End Date</TableHead>
                                        <TableHead>Days</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {leaveData.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No leave records found. Create your first leave record to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        leaveData.data.map((record) => (
                                            <TableRow key={record.id}>
                                                <TableCell>{record.staff?.name || record.staff?.employee_id}</TableCell>
                                                <TableCell>
                                                    <span className="text-sm capitalize">
                                                        {record.leave_type.replace('_', ' ')}
                                                    </span>
                                                </TableCell>
                                                <TableCell>{new Date(record.start_date).toLocaleDateString()}</TableCell>
                                                <TableCell>{new Date(record.end_date).toLocaleDateString()}</TableCell>
                                                <TableCell>{record.days_requested}</TableCell>
                                                <TableCell>
                                                    <Badge variant={
                                                        record.status === 'approved' 
                                                            ? 'default'
                                                            : record.status === 'pending'
                                                            ? 'secondary'
                                                            : record.status === 'rejected'
                                                            ? 'destructive'
                                                            : 'outline'
                                                    }>
                                                        {record.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/leave/${record.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/leave/${record.id}/edit`}>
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

                            {leaveData.links && leaveData.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {leaveData.from} to {leaveData.to} of {leaveData.total} records
                                    </div>
                                    <div className="flex gap-2">
                                        {leaveData.links.map((link, index) => (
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
                </div>
            )}
        </AuthenticatedLayout>
    );
}
