import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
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

interface Props {
    trainingRecords?: PaginatedData<Training>;
    noFarm?: boolean;
}

export default function Index({ trainingRecords, noFarm }: Props) {
    const trainingData = trainingRecords || { data: [], links: [], from: 0, to: 0, total: 0 };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this training record?')) {
            router.delete(`/training/${id}`);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            scheduled: 'bg-blue-100 text-blue-800',
            in_progress: 'bg-yellow-100 text-yellow-800',
            completed: 'bg-green-100 text-green-800',
            cancelled: 'bg-gray-100 text-gray-800',
            failed: 'bg-red-100 text-red-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Training Records
                    </h2>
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
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view training records.
                        </p>
                    </CardContent>
                </Card>
            ) : (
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
                                                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(training.status)}`}>
                                                    {training.status.replace('_', ' ')}
                                                </span>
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
            )}
        </AuthenticatedLayout>
    );
}

