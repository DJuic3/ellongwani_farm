import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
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

interface Props {
    leaveRecords?: PaginatedData<LeaveRecord>;
    noFarm?: boolean;
}

export default function Index({ leaveRecords, noFarm }: Props) {
    // Provide default empty paginated data if leaveRecords is undefined
    const leaveData = leaveRecords || { data: [], links: [], from: 0, to: 0, total: 0 };
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this leave record?')) {
            router.delete(`/leave/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Leave Records
                    </h2>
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
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view leave records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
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
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    record.status === 'approved' 
                                                        ? 'bg-green-100 text-green-800'
                                                        : record.status === 'pending'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : record.status === 'rejected'
                                                        ? 'bg-red-100 text-red-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {record.status}
                                                </span>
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
            )}
        </AuthenticatedLayout>
    );
}

