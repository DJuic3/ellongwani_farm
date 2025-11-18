import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, Clock, User, Repeat } from 'lucide-react';

interface Schedule {
    id: number;
    title: string;
    description: string;
    schedule_type: string;
    frequency: string;
    scheduled_time: string;
    start_date: string;
    end_date: string;
    is_recurring: boolean;
    status: string;
    notes: string;
    assignedTo: { name: string } | null;
}

interface Props {
    schedule: Schedule;
}

export default function Show({ schedule }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/schedules">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Schedule - {schedule.title}
                        </h2>
                    </div>
                    <Link href={`/schedules/${schedule.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Schedule: ${schedule.title}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Schedule Details</CardTitle>
                    <CardDescription>Schedule and recurrence information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <p className="text-sm font-medium text-muted-foreground">Title</p>
                            <p className="text-lg font-semibold">{schedule.title}</p>
                        </div>
                        {schedule.description && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Description</p>
                                <p className="text-lg">{schedule.description}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Schedule Type</p>
                            <p className="text-lg capitalize">
                                {schedule.schedule_type.replace('_', ' ')}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Repeat className="h-4 w-4" />
                                Frequency
                            </p>
                            <p className="text-lg capitalize">
                                {schedule.frequency}
                                {schedule.is_recurring && ' (Recurring)'}
                            </p>
                        </div>
                        {schedule.assignedTo && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Assigned To
                                </p>
                                <p className="text-lg">{schedule.assignedTo.name}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                schedule.status === 'active' 
                                    ? 'bg-green-100 text-green-800'
                                    : schedule.status === 'paused'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {schedule.status}
                            </span>
                        </div>
                        {schedule.scheduled_time && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Clock className="h-4 w-4" />
                                    Scheduled Time
                                </p>
                                <p className="text-lg">{new Date(schedule.scheduled_time).toLocaleString()}</p>
                            </div>
                        )}
                        {schedule.start_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Start Date
                                </p>
                                <p className="text-lg">{new Date(schedule.start_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {schedule.end_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">End Date</p>
                                <p className="text-lg">{new Date(schedule.end_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {schedule.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{schedule.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

