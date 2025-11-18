import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Customer {
    id: number;
    name: string;
}

interface Communication {
    id: number;
    communication_type: string;
    direction: string;
    subject?: string;
    status: string;
    priority: string;
    category: string;
    message: string;
    response_date?: string;
    customer: Customer;
}

interface Props {
    communications?: PaginatedData<Communication>;
    noFarm?: boolean;
}

export default function Index({ communications, noFarm }: Props) {
    const commData = communications || { data: [], links: [], from: 0, to: 0, total: 0 };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this communication?')) {
            router.delete(`/communications/${id}`);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            draft: 'bg-gray-100 text-gray-800',
            sent: 'bg-blue-100 text-blue-800',
            received: 'bg-green-100 text-green-800',
            read: 'bg-purple-100 text-purple-800',
            replied: 'bg-indigo-100 text-indigo-800',
            archived: 'bg-gray-100 text-gray-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getPriorityColor = (priority: string) => {
        const colors: Record<string, string> = {
            low: 'bg-gray-100 text-gray-800',
            normal: 'bg-blue-100 text-blue-800',
            high: 'bg-orange-100 text-orange-800',
            urgent: 'bg-red-100 text-red-800',
        };
        return colors[priority] || 'bg-gray-100 text-gray-800';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Customer Communications
                    </h2>
                    <Link href="/communications/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Communication
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Customer Communications" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view communications.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Communications</CardTitle>
                        <CardDescription>
                            Manage customer communications and feedback
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Direction</TableHead>
                                    <TableHead>Subject</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Priority</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {commData.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                            No communications found. Create your first communication to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    commData.data.map((comm) => (
                                        <TableRow key={comm.id}>
                                            <TableCell className="font-medium">{comm.customer?.name || '-'}</TableCell>
                                            <TableCell className="capitalize">{comm.communication_type}</TableCell>
                                            <TableCell className="capitalize">{comm.direction}</TableCell>
                                            <TableCell>{comm.subject || '-'}</TableCell>
                                            <TableCell className="capitalize">{comm.category}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(comm.status)}`}>
                                                    {comm.status}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(comm.priority)}`}>
                                                    {comm.priority}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/communications/${comm.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/communications/${comm.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(comm.id)}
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

                        {commData.links && commData.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {commData.from} to {commData.to} of {commData.total} records
                                </div>
                                <div className="flex gap-2">
                                    {commData.links.map((link, index) => (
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

