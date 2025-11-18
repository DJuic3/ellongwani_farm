import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Activity, AlertCircle } from 'lucide-react';

interface DashboardProps {
    livestockStats?: {
        total_animals: number;
        by_type: Record<string, number>;
        by_gender: Record<string, number>;
    };
    horticultureStats?: {
        total_crops: number;
        by_status: Record<string, number>;
        total_area: number;
    };
    financialSummary?: {
        income: number;
        expenses: number;
        profit: number;
    };
    alerts?: Array<{
        id: number;
        title: string;
        severity: string;
    }>;
    noFarm?: boolean;
    farmId?: number;
}

export default function Dashboard({
    livestockStats,
    horticultureStats,
    financialSummary,
    alerts = [],
    noFarm = false,
    farmId,
}: DashboardProps) {
    // Set farmId for WebSocket connections
    React.useEffect(() => {
        if (farmId) {
            window.farmId = farmId;
        }
    }, [farmId]);

    // Listen for real-time updates
    React.useEffect(() => {
        if (window.Echo && farmId) {
            const handleDataUpdate = (event: CustomEvent) => {
                // Refresh page data when updates occur
                window.location.reload();
            };

            window.addEventListener('data-updated', handleDataUpdate as EventListener);
            window.addEventListener('alert-created', handleDataUpdate as EventListener);

            return () => {
                window.removeEventListener('data-updated', handleDataUpdate as EventListener);
                window.removeEventListener('alert-created', handleDataUpdate as EventListener);
            };
        }
    }, [farmId]);
    if (noFarm) {
        return (
            <AuthenticatedLayout
                header={
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Dashboard
                    </h2>
                }
            >
                <Head title="Dashboard" />
                <div className="py-12">
                    <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                        <Card>
                            <CardHeader>
                                <CardTitle>No Farm Selected</CardTitle>
                                <CardDescription>
                                    Please select a farm to view the dashboard.
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Stats Grid */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    Total Animals
                                </CardTitle>
                                <Activity className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {livestockStats?.total_animals || 0}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Active livestock
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    Total Crops
                                </CardTitle>
                                <Activity className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {horticultureStats?.total_crops || 0}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Active crops
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    Income
                                </CardTitle>
                                <TrendingUp className="h-4 w-4 text-green-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    ${financialSummary?.income?.toLocaleString() || '0.00'}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    This month
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    Profit
                                </CardTitle>
                                {financialSummary && financialSummary.profit >= 0 ? (
                                    <TrendingUp className="h-4 w-4 text-green-600" />
                                ) : (
                                    <TrendingDown className="h-4 w-4 text-red-600" />
                                )}
                            </CardHeader>
                            <CardContent>
                                <div className={`text-2xl font-bold ${
                                    financialSummary && financialSummary.profit >= 0 
                                        ? 'text-green-600' 
                                        : 'text-red-600'
                                }`}>
                                    ${financialSummary?.profit?.toLocaleString() || '0.00'}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    This month
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Alerts Section */}
                    {alerts.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <AlertCircle className="h-5 w-5" />
                                    Active Alerts
                                </CardTitle>
                                <CardDescription>
                                    Critical issues requiring attention
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {alerts.map((alert) => (
                                        <div
                                            key={alert.id}
                                            className="flex items-center justify-between p-3 border rounded-lg"
                                        >
                                            <span className="font-medium">{alert.title}</span>
                                            <span className={`px-2 py-1 text-xs rounded ${
                                                alert.severity === 'critical' 
                                                    ? 'bg-red-100 text-red-800' 
                                                    : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {alert.severity}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Quick Stats */}
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Livestock Overview</CardTitle>
                                <CardDescription>Animals by type</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {livestockStats?.by_type ? (
                                    <div className="space-y-2">
                                        {Object.entries(livestockStats.by_type).map(([type, count]) => (
                                            <div key={type} className="flex justify-between">
                                                <span className="capitalize">{type}</span>
                                                <span className="font-semibold">{count}</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground">No data available</p>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Crop Status</CardTitle>
                                <CardDescription>Current crop status</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {horticultureStats?.by_status ? (
                                    <div className="space-y-2">
                                        {Object.entries(horticultureStats.by_status).map(([status, count]) => (
                                            <div key={status} className="flex justify-between">
                                                <span className="capitalize">{status}</span>
                                                <span className="font-semibold">{count}</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground">No data available</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
