import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Task {
    id: number;
    title: string;
    priority: string;
    status: string;
    due_date: string;
    assignedTo: { name: string } | null;
    category: string;
}

interface Props {
    tasks?: PaginatedData<Task>;
    noFarm?: boolean;
}

export default function Index({ tasks, noFarm }: Props) {
    // Provide default empty paginated data if tasks is undefined
    const tasksData = tasks || { data: [], links: [], from: 0, to: 0, total: 0 };
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this task?')) {
            router.delete(`/tasks/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Tasks
                    </h2>
                    <Link href="/tasks/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Task
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Tasks" />

            <div className="py-6">
                <div className="space-y-6 px-4 sm:px-6 lg:px-8">
                    {noFarm ? (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <p className="text-muted-foreground">
                                    Please select a farm to view tasks.
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card className="w-full shadow-sm">
                            <CardHeader>
                                <CardTitle>Tasks</CardTitle>
                                <CardDescription>
                                    Manage tasks and assignments
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Assigned To</TableHead>
                                    <TableHead>Priority</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Due Date</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tasksData.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No tasks found. Create your first task to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    tasksData.data.map((task) => (
                                        <TableRow key={task.id}>
                                            <TableCell className="font-medium">{task.title}</TableCell>
                                            <TableCell>{task.assignedTo?.name || '-'}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    task.priority === 'high' 
                                                        ? 'bg-red-100 text-red-800'
                                                        : task.priority === 'medium'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-green-100 text-green-800'
                                                }`}>
                                                    {task.priority}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    task.status === 'completed' 
                                                        ? 'bg-green-100 text-green-800'
                                                        : task.status === 'in_progress'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : task.status === 'pending'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {task.status}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {task.due_date ? new Date(task.due_date).toLocaleDateString() : '-'}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/tasks/${task.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/tasks/${task.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => handleDelete(task.id)}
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

                        {tasksData.links && tasksData.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {tasksData.from} to {tasksData.to} of {tasksData.total} records
                                </div>
                                <div className="flex gap-2">
                                    {tasksData.links.map((link, index) => (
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

