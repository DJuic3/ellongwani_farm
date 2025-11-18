import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Eye, CheckCircle, XCircle, AlertTriangle, Bell, CheckCircle2, Clock } from 'lucide-react';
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

interface Stats {
    total_alerts: number;
    active_alerts: number;
    acknowledged_alerts: number;
    resolved_alerts: number;
}

interface Props {
    alerts?: PaginatedData<Alert>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ alerts, stats, noFarm }: Props) {
    const alertsData = alerts || { data: [], links: [], from: 0, to: 0, total: 0 };
    const handleAcknowledge = (id: number) => {
        router.post(`/alerts/${id}/acknowledge`);
    };

    const handleResolve = (id: number) => {
        router.post(`/alerts/${id}/resolve`);
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Monitoring & Analytics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Alerts
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Alerts" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view alerts.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Total Alerts</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Bell className="h-6 w-6" />
                                        {stats.total_alerts || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-red-500 via-red-600 to-rose-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-red-100">Active</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <AlertTriangle className="h-6 w-6" />
                                        {stats.active_alerts || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-yellow-500 via-amber-500 to-orange-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-yellow-100">Acknowledged</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Clock className="h-6 w-6" />
                                        {stats.acknowledged_alerts || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Resolved</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <CheckCircle2 className="h-6 w-6" />
                                        {stats.resolved_alerts || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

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
                                                    <Badge variant={
                                                        alert.severity === 'critical' 
                                                            ? 'destructive'
                                                            : alert.severity === 'high'
                                                            ? 'default'
                                                            : 'secondary'
                                                    }>
                                                        {alert.severity}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={
                                                        alert.status === 'resolved' 
                                                            ? 'default'
                                                            : alert.status === 'acknowledged'
                                                            ? 'secondary'
                                                            : 'outline'
                                                    }>
                                                        {alert.status}
                                                    </Badge>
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
                </div>
            )}
        </AuthenticatedLayout>
    );
}
