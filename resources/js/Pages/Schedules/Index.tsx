import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Schedule {
    id: number;
    title: string;
    schedule_type: string;
    frequency: string;
    scheduled_time: string;
    start_date: string;
    end_date: string;
    is_recurring: boolean;
    status: string;
    assignedTo: { name: string } | null;
}

interface Props {
    schedules?: PaginatedData<Schedule>;
    noFarm?: boolean;
}

export default function Index({ schedules, noFarm }: Props) {
    // Provide default empty paginated data if schedules is undefined
    const schedulesData = schedules || { data: [], links: [], from: 0, to: 0, total: 0 };
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this schedule?')) {
            router.delete(`/schedules/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Schedules
                    </h2>
                    <Link href="/schedules/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Schedule
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Schedules" />

            <div className="py-6">
                <div className="space-y-6 px-4 sm:px-6 lg:px-8">
                    {noFarm ? (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <p className="text-muted-foreground">
                                    Please select a farm to view schedules.
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card className="w-full shadow-sm">
                            <CardHeader>
                                <CardTitle>Schedules</CardTitle>
                                <CardDescription>
                                    Manage recurring and one-time schedules
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Frequency</TableHead>
                                    <TableHead>Assigned To</TableHead>
                                    <TableHead>Start Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {schedulesData.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No schedules found. Create your first schedule to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    schedulesData.data.map((schedule) => (
                                        <TableRow key={schedule.id}>
                                            <TableCell className="font-medium">{schedule.title}</TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">
                                                    {schedule.schedule_type.replace('_', ' ')}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">
                                                    {schedule.frequency}
                                                    {schedule.is_recurring && ' (Recurring)'}
                                                </span>
                                            </TableCell>
                                            <TableCell>{schedule.assignedTo?.name || '-'}</TableCell>
                                            <TableCell>
                                                {schedule.start_date ? new Date(schedule.start_date).toLocaleDateString() : '-'}
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    schedule.status === 'active' 
                                                        ? 'bg-green-100 text-green-800'
                                                        : schedule.status === 'paused'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {schedule.status}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/schedules/${schedule.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/schedules/${schedule.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => handleDelete(schedule.id)}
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

                        {schedulesData.links && schedulesData.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {schedulesData.from} to {schedulesData.to} of {schedulesData.total} records
                                </div>
                                <div className="flex gap-2">
                                    {schedulesData.links.map((link, index) => (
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
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

