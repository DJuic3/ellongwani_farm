import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { TrendingUp, TrendingDown, Activity, AlertCircle, DollarSign, BarChart3, Leaf, Layers } from 'lucide-react';
import {
    ResponsiveContainer,
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
} from 'recharts';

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
    financialTrend?: Array<{ period: string; income: number; expenses: number }>;
    financialCategoryBreakdown?: Array<{ category: string; income: number; expenses: number }>;
    accountSnapshot?: {
        cash_on_hand: number;
        bank_balances: number;
        sales_revenue: number;
        inventory_value: number;
        cogs: number;
        total_accounts: number;
        active_accounts: number;
    };
}

export default function Dashboard({
    livestockStats,
    horticultureStats,
    financialSummary,
    financialTrend = [],
    financialCategoryBreakdown = [],
    accountSnapshot,
    alerts = [],
    noFarm = false,
    farmId,
}: DashboardProps) {
    const incomeExpenseData = financialTrend;
    const categoryData = financialCategoryBreakdown;
    const animalTypeData = livestockStats?.by_type
        ? Object.entries(livestockStats.by_type).map(([name, value]) => ({ name, value }))
        : [];
    const cropStatusData = horticultureStats?.by_status
        ? Object.entries(horticultureStats.by_status).map(([name, value]) => ({ name, value }))
        : [];
    const COLORS = ['#6366F1', '#22C55E', '#F97316', '#14B8A6', '#EC4899', '#8B5CF6'];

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
            fullWidth
            header={
                <div>
                    <p className="text-xs uppercase tracking-wide text-gray-500">Overview</p>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Dashboard
                    </h2>
                </div>
            }
        >
            <Head title="Dashboard" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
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

                    <div className="grid gap-4 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="pb-2">
                                <CardDescription>Cash on Hand</CardDescription>
                                <CardTitle className="text-2xl flex items-center gap-2 text-emerald-600">
                                    <DollarSign className="h-5 w-5" />
                                    {(accountSnapshot?.cash_on_hand ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs text-gray-500">
                                Bank Balance: {(accountSnapshot?.bank_balances ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardDescription>Sales Revenue</CardDescription>
                                <CardTitle className="text-2xl text-indigo-600">
                                    {(accountSnapshot?.sales_revenue ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardDescription>Inventory Value</CardDescription>
                                <CardTitle className="text-2xl text-blue-600">
                                    {(accountSnapshot?.inventory_value ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardDescription>COGS</CardDescription>
                                <CardTitle className="text-2xl text-rose-600">
                                    {(accountSnapshot?.cogs ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Income vs Expenses</CardTitle>
                                <CardDescription>Past {incomeExpenseData.length} months</CardDescription>
                            </CardHeader>
                            <CardContent className="h-72">
                                {incomeExpenseData.length ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={incomeExpenseData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="period" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Line type="monotone" dataKey="income" stroke="#22C55E" strokeWidth={3} />
                                            <Line type="monotone" dataKey="expenses" stroke="#EF4444" strokeWidth={3} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <p className="text-sm text-muted-foreground">No financial trend data</p>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Financial Breakdown</CardTitle>
                                <CardDescription>Income vs expenses by category</CardDescription>
                            </CardHeader>
                            <CardContent className="h-72">
                                {categoryData.length ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={categoryData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="category" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="income" fill="#22C55E" />
                                            <Bar dataKey="expenses" fill="#EF4444" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <p className="text-sm text-muted-foreground">No category data</p>
                                )}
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

                    <div className="grid gap-4 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Livestock Overview</CardTitle>
                                <CardDescription>Animals by type</CardDescription>
                            </CardHeader>
                            <CardContent className="h-64">
                                {animalTypeData.length ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={animalTypeData} dataKey="value" nameKey="name" label>
                                                {animalTypeData.map((_, index) => (
                                                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <p className="text-sm text-muted-foreground">No data available</p>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Crop Status</CardTitle>
                                <CardDescription>Current crop distribution</CardDescription>
                            </CardHeader>
                            <CardContent className="h-64">
                                {cropStatusData.length ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={cropStatusData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip />
                                            <Bar dataKey="value" fill="#10B981" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <p className="text-sm text-muted-foreground">No data available</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
        </AuthenticatedLayout>
    );
}
