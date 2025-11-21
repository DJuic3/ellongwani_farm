import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { ArrowLeft, Edit, Calendar, MapPin, Clock, Bell } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface EmployeeEvent {
    id: number;
    staff_id?: number;
    event_type: string;
    title: string;
    description?: string;
    event_date: string;
    event_time?: string;
    location?: string;
    send_notification: boolean;
    notify_all_staff: boolean;
    notes?: string;
    staff?: Staff;
}

interface Props {
    event: EmployeeEvent;
}

export default function Show({ event }: Props) {
    const getEventTypeBadge = (type: string) => {
        const variants: Record<string, string> = {
            'birthday': 'bg-pink-100 text-pink-800',
            'anniversary': 'bg-purple-100 text-purple-800',
            'company_event': 'bg-blue-100 text-blue-800',
            'celebration': 'bg-green-100 text-green-800',
            'other': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[type] || 'bg-gray-100 text-gray-800'}>
                {type.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/employee-events">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                {event.title}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Employee Event Details
                            </p>
                        </div>
                    </div>
                    <Link href={`/employee-events/${event.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Event: ${event.title}`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Event Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Event Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Event Type</p>
                                <div className="mt-1">{getEventTypeBadge(event.event_type)}</div>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Title</p>
                                <p className="text-base font-semibold">{event.title}</p>
                            </div>
                            {event.staff && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Employee</p>
                                        <p className="text-base font-semibold">
                                            {event.staff.first_name} {event.staff.last_name} ({event.staff.employee_id})
                                        </p>
                                    </div>
                                </>
                            )}
                            {!event.staff && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Scope</p>
                                        <p className="text-base">All Staff</p>
                                    </div>
                                </>
                            )}
                            {event.description && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Description</p>
                                        <p className="text-base whitespace-pre-wrap">{event.description}</p>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Date, Time & Location */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5" />
                                Schedule & Location
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Event Date
                                </p>
                                <p className="text-base">
                                    {new Date(event.event_date).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            {event.event_time && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Clock className="h-4 w-4" />
                                            Event Time
                                        </p>
                                        <p className="text-base">
                                            {new Date(`2000-01-01T${event.event_time}`).toLocaleTimeString('en-US', {
                                                hour: 'numeric',
                                                minute: '2-digit',
                                            })}
                                        </p>
                                    </div>
                                </>
                            )}
                            {event.location && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <MapPin className="h-4 w-4" />
                                            Location
                                        </p>
                                        <p className="text-base">{event.location}</p>
                                    </div>
                                </>
                            )}
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Bell className="h-4 w-4" />
                                    Notifications
                                </p>
                                <div className="mt-2 space-y-1">
                                    <p className="text-sm">
                                        Send Notification: {event.send_notification ? 'Yes' : 'No'}
                                    </p>
                                    <p className="text-sm">
                                        Notify All Staff: {event.notify_all_staff ? 'Yes' : 'No'}
                                    </p>
                                </div>
                            </div>
                            {event.notes && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                                        <p className="text-base whitespace-pre-wrap">{event.notes}</p>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

