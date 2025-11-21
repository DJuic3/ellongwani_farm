import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { 
    ArrowLeft, Edit, Calendar, Clock, User, Repeat, 
    Tag, FileText, CheckCircle2, PauseCircle, XCircle, 
    CalendarCheck, CalendarX
} from 'lucide-react';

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
    const formatTime = (timeStr: string) => {
        if (timeStr && timeStr.match(/^\d{2}:\d{2}:\d{2}$/)) {
            const [hours, minutes] = timeStr.split(':');
            const hour12 = parseInt(hours) % 12 || 12;
            const ampm = parseInt(hours) >= 12 ? 'PM' : 'AM';
            return `${hour12}:${minutes} ${ampm}`;
        }
        return timeStr;
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'active':
                return {
                    icon: CheckCircle2,
                    className: 'bg-green-50 text-green-700 border-green-200',
                    label: 'Active'
                };
            case 'paused':
                return {
                    icon: PauseCircle,
                    className: 'bg-yellow-50 text-yellow-700 border-yellow-200',
                    label: 'Paused'
                };
            case 'completed':
                return {
                    icon: CheckCircle2,
                    className: 'bg-blue-50 text-blue-700 border-blue-200',
                    label: 'Completed'
                };
            case 'cancelled':
                return {
                    icon: XCircle,
                    className: 'bg-red-50 text-red-700 border-red-200',
                    label: 'Cancelled'
                };
            default:
                return {
                    icon: CheckCircle2,
                    className: 'bg-gray-50 text-gray-700 border-gray-200',
                    label: status
                };
        }
    };

    const statusConfig = getStatusConfig(schedule.status);
    const StatusIcon = statusConfig.icon;

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/schedules">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                {schedule.title}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Schedule Details
                            </p>
                        </div>
                    </div>
                    <Link href={`/schedules/${schedule.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Schedule
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Schedule: ${schedule.title}`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Status Badge */}
                <div className="flex items-center gap-3">
                    <Badge 
                        variant="outline" 
                        className={`${statusConfig.className} px-4 py-2 text-sm font-medium flex items-center gap-2`}
                    >
                        <StatusIcon className="h-4 w-4" />
                        {statusConfig.label}
                    </Badge>
                    {schedule.is_recurring && (
                        <Badge variant="outline" className="px-4 py-2 text-sm font-medium flex items-center gap-2 bg-purple-50 text-purple-700 border-purple-200">
                            <Repeat className="h-4 w-4" />
                            Recurring
                        </Badge>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Overview */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    Overview
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {schedule.description && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Description</p>
                                        <p className="text-base leading-relaxed text-gray-700 whitespace-pre-wrap">
                                            {schedule.description}
                                        </p>
                                    </div>
                                )}
                                {schedule.notes && (
                                    <>
                                        <Separator />
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                                            <p className="text-base leading-relaxed text-gray-700 whitespace-pre-wrap">
                                                {schedule.notes}
                                            </p>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Schedule Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="h-5 w-5" />
                                    Schedule Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Type</p>
                                    <div className="flex items-center gap-2">
                                        <Tag className="h-4 w-4 text-muted-foreground" />
                                        <p className="text-base font-medium capitalize">
                                            {schedule.schedule_type.replace('_', ' ')}
                                        </p>
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Frequency</p>
                                    <div className="flex items-center gap-2">
                                        <Repeat className="h-4 w-4 text-muted-foreground" />
                                        <p className="text-base font-medium capitalize">
                                            {schedule.frequency}
                                        </p>
                                    </div>
                                </div>

                                {schedule.scheduled_time && (
                                    <>
                                        <Separator />
                                        <div className="space-y-1">
                                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Scheduled Time</p>
                                            <div className="flex items-center gap-2">
                                                <Clock className="h-4 w-4 text-muted-foreground" />
                                                <p className="text-base font-medium">
                                                    {formatTime(schedule.scheduled_time)}
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {schedule.start_date && (
                                    <>
                                        <Separator />
                                        <div className="space-y-1">
                                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Start Date</p>
                                            <div className="flex items-center gap-2">
                                                <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                                                <p className="text-base font-medium">
                                                    {new Date(schedule.start_date).toLocaleDateString('en-US', {
                                                        weekday: 'long',
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {schedule.end_date && (
                                    <>
                                        <Separator />
                                        <div className="space-y-1">
                                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">End Date</p>
                                            <div className="flex items-center gap-2">
                                                <CalendarX className="h-4 w-4 text-muted-foreground" />
                                                <p className="text-base font-medium">
                                                    {new Date(schedule.end_date).toLocaleDateString('en-US', {
                                                        weekday: 'long',
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        {/* Assignment */}
                        {schedule.assignedTo && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <User className="h-5 w-5" />
                                        Assignment
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                            <User className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Assigned To</p>
                                            <p className="text-base font-semibold">{schedule.assignedTo.name}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
