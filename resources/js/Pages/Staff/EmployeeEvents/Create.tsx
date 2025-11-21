import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { Checkbox } from '@/Components/ui/checkbox';
import { ArrowLeft } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
    date_of_birth?: string;
}

interface Props {
    staff: Staff[];
}

export default function Create({ staff = [] }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        staff_id: '',
        event_type: 'birthday',
        title: '',
        description: '',
        event_date: new Date().toISOString().split('T')[0],
        event_time: '',
        location: '',
        send_notification: true,
        notify_all_staff: false,
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/employee-events');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/employee-events">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Create Employee Event
                    </h2>
                </div>
            }
        >
            <Head title="Create Employee Event" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>New Employee Event</CardTitle>
                        <CardDescription>Create a birthday, anniversary, or company event</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="event_type">Event Type *</Label>
                                    <Select
                                        value={data.event_type}
                                        onValueChange={(value) => setData('event_type', value)}
                                    >
                                        <SelectTrigger id="event_type">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="birthday">Birthday</SelectItem>
                                            <SelectItem value="anniversary">Anniversary</SelectItem>
                                            <SelectItem value="company_event">Company Event</SelectItem>
                                            <SelectItem value="celebration">Celebration</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.event_type && (
                                        <p className="text-sm text-red-600 mt-1">{errors.event_type}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="staff_id">Employee (Optional - leave blank for company-wide events)</Label>
                                    <Select
                                        value={data.staff_id}
                                        onValueChange={(value) => setData('staff_id', value)}
                                    >
                                        <SelectTrigger id="staff_id">
                                            <SelectValue placeholder="Select employee (optional)" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Staff</SelectItem>
                                            {staff.map((s) => (
                                                <SelectItem key={s.id} value={s.id.toString()}>
                                                    {s.first_name} {s.last_name} ({s.employee_id})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="title">Title *</Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="e.g., John's Birthday, Annual Company Picnic"
                                />
                                {errors.title && (
                                    <p className="text-sm text-red-600 mt-1">{errors.title}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    rows={3}
                                    placeholder="Event description..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <Label htmlFor="event_date">Event Date *</Label>
                                    <Input
                                        id="event_date"
                                        type="date"
                                        value={data.event_date}
                                        onChange={(e) => setData('event_date', e.target.value)}
                                    />
                                    {errors.event_date && (
                                        <p className="text-sm text-red-600 mt-1">{errors.event_date}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="event_time">Event Time</Label>
                                    <Input
                                        id="event_time"
                                        type="time"
                                        value={data.event_time}
                                        onChange={(e) => setData('event_time', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="location">Location</Label>
                                    <Input
                                        id="location"
                                        value={data.location}
                                        onChange={(e) => setData('location', e.target.value)}
                                        placeholder="e.g., Main Office, Conference Room"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="send_notification"
                                        checked={data.send_notification}
                                        onCheckedChange={(checked) => setData('send_notification', checked === true)}
                                    />
                                    <Label htmlFor="send_notification" className="font-normal">
                                        Send Notification
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="notify_all_staff"
                                        checked={data.notify_all_staff}
                                        onCheckedChange={(checked) => setData('notify_all_staff', checked === true)}
                                    />
                                    <Label htmlFor="notify_all_staff" className="font-normal">
                                        Notify All Staff
                                    </Label>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    rows={3}
                                />
                                {errors.notes && (
                                    <p className="text-sm text-red-600 mt-1">{errors.notes}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href="/employee-events">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Creating...' : 'Create Event'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

