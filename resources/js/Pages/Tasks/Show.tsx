import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Calendar, User, Flag } from 'lucide-react';

interface Task {
    id: number;
    title: string;
    description: string;
    priority: string;
    status: string;
    due_date: string;
    completed_date: string;
    category: string;
    notes: string;
    assignedTo: { name: string } | null;
    assignedBy: { name: string } | null;
}

interface Props {
    task: Task;
}

export default function Show({ task }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/tasks">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Task - {task.title}
                        </h2>
                    </div>
                    <Link href={`/tasks/${task.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Task: ${task.title}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Task Details</CardTitle>
                    <CardDescription>Task and assignment information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <p className="text-sm font-medium text-muted-foreground">Title</p>
                            <p className="text-lg font-semibold">{task.title}</p>
                        </div>
                        {task.description && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Description</p>
                                <p className="text-lg">{task.description}</p>
                            </div>
                        )}
                        {task.assignedTo && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Assigned To
                                </p>
                                <p className="text-lg">{task.assignedTo.name}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Flag className="h-4 w-4" />
                                Priority
                            </p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                task.priority === 'high' 
                                    ? 'bg-red-100 text-red-800'
                                    : task.priority === 'medium'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-green-100 text-green-800'
                            }`}>
                                {task.priority}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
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
                        </div>
                        {task.due_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Due Date
                                </p>
                                <p className="text-lg">{new Date(task.due_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {task.completed_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Completed Date</p>
                                <p className="text-lg">{new Date(task.completed_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {task.category && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Category</p>
                                <p className="text-lg">{task.category}</p>
                            </div>
                        )}
                        {task.assignedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Assigned By</p>
                                <p className="text-lg">{task.assignedBy.name}</p>
                            </div>
                        )}
                        {task.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{task.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

