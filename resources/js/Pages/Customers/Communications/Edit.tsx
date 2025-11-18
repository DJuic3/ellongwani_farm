import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Customer {
    id: number;
    name: string;
}

interface Communication {
    id: number;
    customer_id: number;
    communication_type: string;
    direction: string;
    subject?: string;
    message: string;
    status: string;
    priority: string;
    category: string;
    response?: string;
    response_date?: string;
    requires_followup: boolean;
    followup_date?: string;
    satisfaction_rating?: string;
    feedback_notes?: string;
}

interface Props {
    communication: Communication;
    customers?: Customer[];
}

export default function Edit({ communication, customers = [] }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        customer_id: String(communication.customer_id),
        communication_type: communication.communication_type,
        direction: communication.direction,
        subject: communication.subject || '',
        message: communication.message,
        status: communication.status,
        priority: communication.priority,
        category: communication.category,
        response: communication.response || '',
        response_date: communication.response_date || '',
        requires_followup: communication.requires_followup,
        followup_date: communication.followup_date || '',
        satisfaction_rating: communication.satisfaction_rating || '',
        feedback_notes: communication.feedback_notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/communications/${communication.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/communications/${communication.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Communication
                    </h2>
                </div>
            }
        >
            <Head title="Edit Communication" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Communication Information</CardTitle>
                    <CardDescription>
                        Update the details for this communication
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="customer_id">Customer *</Label>
                                <Select
                                    value={data.customer_id}
                                    onValueChange={(value) => setData('customer_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {customers.map((customer) => (
                                            <SelectItem key={customer.id} value={String(customer.id)}>
                                                {customer.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="communication_type">Communication Type *</Label>
                                <Select
                                    value={data.communication_type}
                                    onValueChange={(value) => setData('communication_type', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="email">Email</SelectItem>
                                        <SelectItem value="phone">Phone</SelectItem>
                                        <SelectItem value="meeting">Meeting</SelectItem>
                                        <SelectItem value="visit">Visit</SelectItem>
                                        <SelectItem value="letter">Letter</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="direction">Direction *</Label>
                                <Select
                                    value={data.direction}
                                    onValueChange={(value) => setData('direction', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="inbound">Inbound</SelectItem>
                                        <SelectItem value="outbound">Outbound</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Status *</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) => setData('status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="sent">Sent</SelectItem>
                                        <SelectItem value="received">Received</SelectItem>
                                        <SelectItem value="read">Read</SelectItem>
                                        <SelectItem value="replied">Replied</SelectItem>
                                        <SelectItem value="archived">Archived</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="priority">Priority *</Label>
                                <Select
                                    value={data.priority}
                                    onValueChange={(value) => setData('priority', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="normal">Normal</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                        <SelectItem value="urgent">Urgent</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category">Category *</Label>
                                <Select
                                    value={data.category}
                                    onValueChange={(value) => setData('category', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="inquiry">Inquiry</SelectItem>
                                        <SelectItem value="complaint">Complaint</SelectItem>
                                        <SelectItem value="feedback">Feedback</SelectItem>
                                        <SelectItem value="order">Order</SelectItem>
                                        <SelectItem value="payment">Payment</SelectItem>
                                        <SelectItem value="support">Support</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="subject">Subject</Label>
                                <Input
                                    id="subject"
                                    value={data.subject}
                                    onChange={(e) => setData('subject', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="message">Message *</Label>
                                <textarea
                                    id="message"
                                    value={data.message}
                                    onChange={(e) => setData('message', e.target.value)}
                                    className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    required
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="response">Response</Label>
                                <textarea
                                    id="response"
                                    value={data.response}
                                    onChange={(e) => setData('response', e.target.value)}
                                    className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="response_date">Response Date</Label>
                                <Input
                                    id="response_date"
                                    type="date"
                                    value={data.response_date}
                                    onChange={(e) => setData('response_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="followup_date">Follow-up Date</Label>
                                <Input
                                    id="followup_date"
                                    type="date"
                                    value={data.followup_date}
                                    onChange={(e) => setData('followup_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="satisfaction_rating">Satisfaction Rating</Label>
                                <Select
                                    value={data.satisfaction_rating ? String(data.satisfaction_rating) : undefined}
                                    onValueChange={(value) => setData('satisfaction_rating', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select rating" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="very_satisfied">Very Satisfied</SelectItem>
                                        <SelectItem value="satisfied">Satisfied</SelectItem>
                                        <SelectItem value="neutral">Neutral</SelectItem>
                                        <SelectItem value="dissatisfied">Dissatisfied</SelectItem>
                                        <SelectItem value="very_dissatisfied">Very Dissatisfied</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="feedback_notes">Feedback Notes</Label>
                                <textarea
                                    id="feedback_notes"
                                    value={data.feedback_notes}
                                    onChange={(e) => setData('feedback_notes', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href={`/communications/${communication.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Communication'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

