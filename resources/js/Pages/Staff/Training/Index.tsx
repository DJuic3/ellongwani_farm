import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, GraduationCap, CheckCircle, Clock, Calendar } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
}

interface Training {
    id: number;
    training_title: string;
    training_type: string;
    training_date: string;
    completion_date?: string;
    status: string;
    provider?: string;
    duration_hours?: number;
    cost?: number;
    currency: string;
    staff: Staff;
}

interface Stats {
    total_records: number;
    completed: number;
    in_progress: number;
    scheduled: number;
    by_type: Record<string, number>;
}

interface Props {
    trainingRecords?: PaginatedData<Training>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ trainingRecords, stats, noFarm }: Props) {
    const trainingData = trainingRecords || { data: [], links: [], from: 0, to: 0, total: 0 };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this training record?')) {
            router.delete(`/training/${id}`);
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
                            Training Records
                        </h2>
                    </div>
                    <Link href="/training/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Training Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Training Records" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view training records.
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
                                        <GraduationCap className="h-6 w-6" />
                                        {stats.total_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Completed</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <CheckCircle className="h-6 w-6" />
                                        {stats.completed || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-yellow-500 via-amber-500 to-orange-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-yellow-100">In Progress</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Clock className="h-6 w-6" />
                                        {stats.in_progress || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-purple-500 via-purple-600 to-violet-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-purple-100">Scheduled</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Calendar className="h-6 w-6" />
                                        {stats.scheduled || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-pink-500 via-pink-600 to-rose-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-pink-100">Training Types</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <GraduationCap className="h-6 w-6" />
                                        {Object.keys(stats.by_type || {}).length}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Training Records</CardTitle>
                            <CardDescription>
                                Manage staff training and development records
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Training Title</TableHead>
                                        <TableHead>Staff Member</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Duration</TableHead>
                                        <TableHead>Cost</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {trainingData.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                                No training records found. Create your first record to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        trainingData.data.map((training) => (
                                            <TableRow key={training.id}>
                                                <TableCell className="font-medium">{training.training_title}</TableCell>
                                                <TableCell>
                                                    {training.staff ? `${training.staff.first_name} ${training.staff.last_name}` : '-'}
                                                </TableCell>
                                                <TableCell className="capitalize">{training.training_type}</TableCell>
                                                <TableCell>{new Date(training.training_date).toLocaleDateString()}</TableCell>
                                                <TableCell>
                                                    <Badge variant={
                                                        training.status === 'completed' 
                                                            ? 'default'
                                                            : training.status === 'in_progress'
                                                            ? 'secondary'
                                                            : training.status === 'scheduled'
                                                            ? 'outline'
                                                            : 'destructive'
                                                    }>
                                                        {training.status.replace('_', ' ')}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {training.duration_hours ? `${training.duration_hours} hrs` : '-'}
                                                </TableCell>
                                                <TableCell>
                                                    {training.cost ? `${training.currency} ${training.cost.toLocaleString()}` : '-'}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/training/${training.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/training/${training.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => handleDelete(training.id)}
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

                            {trainingData.links && trainingData.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {trainingData.from} to {trainingData.to} of {trainingData.total} records
                                    </div>
                                    <div className="flex gap-2">
                                        {trainingData.links.map((link, index) => (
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
