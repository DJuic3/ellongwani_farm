import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { PaginatedData } from '@/types';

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
}

interface Props {
    alerts?: PaginatedData<Alert>;
    noFarm?: boolean;
}

export default function Index({ alerts, noFarm }: Props) {
    // Provide default empty paginated data if alerts is undefined
    const alertsData = alerts || { data: [], links: [], from: 0, to: 0, total: 0 };
    const handleAcknowledge = (id: number) => {
        router.post(`/alerts/${id}/acknowledge`);
    };

    const handleResolve = (id: number) => {
        router.post(`/alerts/${id}/resolve`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Alerts
                    </h2>
                </div>
            }
        >
            <Head title="Alerts" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view alerts.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>System Alerts</CardTitle>
                        <CardDescription>
                            Monitor and manage system alerts
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Severity</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Created</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {alertsData.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No alerts found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    alertsData.data.map((alert) => (
                                        <TableRow key={alert.id}>
                                            <TableCell className="font-medium">{alert.title}</TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">
                                                    {alert.alert_type.replace('_', ' ')}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded flex items-center gap-1 w-fit ${
                                                    alert.severity === 'critical' 
                                                        ? 'bg-red-100 text-red-800'
                                                        : alert.severity === 'high'
                                                        ? 'bg-orange-100 text-orange-800'
                                                        : alert.severity === 'medium'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-blue-100 text-blue-800'
                                                }`}>
                                                    <AlertTriangle className="h-3 w-3" />
                                                    {alert.severity}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    alert.status === 'resolved' 
                                                        ? 'bg-green-100 text-green-800'
                                                        : alert.status === 'acknowledged'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {alert.status}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {new Date(alert.created_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/alerts/${alert.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    {alert.status === 'pending' && (
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleAcknowledge(alert.id)}
                                                            title="Acknowledge"
                                                        >
                                                            <CheckCircle className="h-4 w-4 text-blue-600" />
                                                        </Button>
                                                    )}
                                                    {alert.status !== 'resolved' && (
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleResolve(alert.id)}
                                                            title="Resolve"
                                                        >
                                                            <XCircle className="h-4 w-4 text-green-600" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>

                        {alertsData.links && alertsData.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {alertsData.from} to {alertsData.to} of {alertsData.total} records
                                </div>
                                <div className="flex gap-2">
                                    {alertsData.links.map((link, index) => (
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

