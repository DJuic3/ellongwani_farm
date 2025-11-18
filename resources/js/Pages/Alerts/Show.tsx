import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, CheckCircle, XCircle, AlertTriangle, Calendar } from 'lucide-react';

interface Alert {
    id: number;
    title: string;
    message: string;
    alert_type: string;
    severity: string;
    status: string;
    created_at: string;
    acknowledged_at: string;
    resolved_at: string;
    resolution_notes: string;
    triggeredBy: { name: string } | null;
    acknowledgedBy: { name: string } | null;
}

interface Props {
    alert: Alert;
}

export default function Show({ alert }: Props) {
    const handleAcknowledge = () => {
        router.post(`/alerts/${alert.id}/acknowledge`);
    };

    const handleResolve = () => {
        router.post(`/alerts/${alert.id}/resolve`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/alerts">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Alert - {alert.title}
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        {alert.status === 'pending' && (
                            <Button onClick={handleAcknowledge} variant="outline">
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Acknowledge
                            </Button>
                        )}
                        {alert.status !== 'resolved' && (
                            <Button onClick={handleResolve} variant="outline">
                                <XCircle className="h-4 w-4 mr-2" />
                                Resolve
                            </Button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Alert: ${alert.title}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Alert Details</CardTitle>
                    <CardDescription>System alert information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <p className="text-sm font-medium text-muted-foreground">Title</p>
                            <p className="text-lg font-semibold">{alert.title}</p>
                        </div>
                        <div className="md:col-span-2">
                            <p className="text-sm font-medium text-muted-foreground">Message</p>
                            <p className="text-lg">{alert.message}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Alert Type</p>
                            <p className="text-lg capitalize">
                                {alert.alert_type.replace('_', ' ')}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4" />
                                Severity
                            </p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                alert.severity === 'critical' 
                                    ? 'bg-red-100 text-red-800'
                                    : alert.severity === 'high'
                                    ? 'bg-orange-100 text-orange-800'
                                    : alert.severity === 'medium'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-blue-100 text-blue-800'
                            }`}>
                                {alert.severity}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                alert.status === 'resolved' 
                                    ? 'bg-green-100 text-green-800'
                                    : alert.status === 'acknowledged'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {alert.status}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Created At
                            </p>
                            <p className="text-lg">{new Date(alert.created_at).toLocaleString()}</p>
                        </div>
                        {alert.acknowledged_at && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Acknowledged At</p>
                                <p className="text-lg">{new Date(alert.acknowledged_at).toLocaleString()}</p>
                            </div>
                        )}
                        {alert.resolved_at && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Resolved At</p>
                                <p className="text-lg">{new Date(alert.resolved_at).toLocaleString()}</p>
                            </div>
                        )}
                        {alert.triggeredBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Triggered By</p>
                                <p className="text-lg">{alert.triggeredBy.name}</p>
                            </div>
                        )}
                        {alert.acknowledgedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Acknowledged By</p>
                                <p className="text-lg">{alert.acknowledgedBy.name}</p>
                            </div>
                        )}
                        {alert.resolution_notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Resolution Notes</p>
                                <p className="text-lg">{alert.resolution_notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

