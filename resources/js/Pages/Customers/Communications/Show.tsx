import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';

interface Customer {
    id: number;
    name: string;
}

interface Communication {
    id: number;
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
    customer: Customer;
    contactedBy?: { name: string };
}

interface Props {
    communication: Communication;
}

export default function Show({ communication }: Props) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this communication?')) {
            router.delete(`/communications/${communication.id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/communications">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Communication {communication.subject ? `- ${communication.subject}` : ''}
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/communications/${communication.id}/edit`}>
                            <Button>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Button>
                        </Link>
                        <Button variant="destructive" onClick={handleDelete}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Communication: ${communication.subject || 'No Subject'}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Communication Details</CardTitle>
                    <CardDescription>Customer communication information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Customer</p>
                            <p className="text-lg font-semibold">{communication.customer?.name || '-'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Communication Type</p>
                            <p className="text-lg capitalize">{communication.communication_type}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Direction</p>
                            <p className="text-lg capitalize">{communication.direction}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <p className="text-lg capitalize">{communication.status}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Priority</p>
                            <p className="text-lg capitalize">{communication.priority}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Category</p>
                            <p className="text-lg capitalize">{communication.category}</p>
                        </div>
                        {communication.subject && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Subject</p>
                                <p className="text-lg">{communication.subject}</p>
                            </div>
                        )}
                        {communication.response_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Response Date</p>
                                <p className="text-lg">{new Date(communication.response_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {communication.followup_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Follow-up Date</p>
                                <p className="text-lg">{new Date(communication.followup_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {communication.satisfaction_rating && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Satisfaction Rating</p>
                                <p className="text-lg capitalize">{communication.satisfaction_rating.replace('_', ' ')}</p>
                            </div>
                        )}
                        {communication.contactedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Contacted By</p>
                                <p className="text-lg">{communication.contactedBy.name}</p>
                            </div>
                        )}
                    </div>

                    <div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">Message</p>
                        <p className="text-base whitespace-pre-wrap">{communication.message}</p>
                    </div>

                    {communication.response && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Response</p>
                            <p className="text-base whitespace-pre-wrap">{communication.response}</p>
                        </div>
                    )}

                    {communication.feedback_notes && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Feedback Notes</p>
                            <p className="text-base">{communication.feedback_notes}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

