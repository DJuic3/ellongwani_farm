import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Activity, DollarSign } from 'lucide-react';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Button } from '@/Components/ui/button';

interface LivestockStats {
    total_animals: number;
    by_type: Record<string, number>;
    by_gender: Record<string, number>;
}

interface HorticultureStats {
    total_crops: number;
    by_status: Record<string, number>;
    total_area: number;
}

interface FinancialSummary {
    income: number;
    expenses: number;
    profit: number;
    by_category: Record<string, { income: number; expenses: number }>;
}

interface Trends {
    labels: string[];
    data?: number[];
    income?: number[];
    expenses?: number[];
}

interface Props {
    livestockStats?: LivestockStats;
    horticultureStats?: HorticultureStats;
    financialSummary?: FinancialSummary;
    livestockTrends?: Trends;
    cropTrends?: Trends;
    financialTrends?: Trends;
    startDate: string;
    endDate: string;
    noFarm?: boolean;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function ReportsIndex({
    livestockStats,
    horticultureStats,
    financialSummary,
    livestockTrends,
    cropTrends,
    financialTrends,
    startDate,
    endDate,
    noFarm = false,
}: Props) {
    if (noFarm) {
        return (
            <AuthenticatedLayout
                fullWidth
                header={
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Reports & Analytics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Reports & Analytics
                        </h2>
                    </div>
                }
            >
                <Head title="Reports" />
                <Card>
                    <CardHeader>
                        <CardTitle>No Farm Selected</CardTitle>
                        <CardDescription>
                            Please select a farm to view reports.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </AuthenticatedLayout>
        );
    }

    // Prepare data for charts
    const livestockTypeData = livestockStats?.by_type 
        ? Object.entries(livestockStats.by_type).map(([name, value]) => ({ name, value }))
        : [];

    const cropStatusData = horticultureStats?.by_status
        ? Object.entries(horticultureStats.by_status).map(([name, value]) => ({ name, value }))
        : [];

    const financialCategoryData = financialSummary?.by_category
        ? Object.entries(financialSummary.by_category).map(([name, data]) => ({
              name,
              income: data.income,
              expenses: data.expenses,
          }))
        : [];

    const livestockTrendData = livestockTrends?.labels?.map((label, index) => ({
        month: label,
        animals: livestockTrends.data?.[index] || 0,
    })) || [];

    const cropTrendData = cropTrends?.labels?.map((label, index) => ({
        month: label,
        crops: cropTrends.data?.[index] || 0,
    })) || [];

    const financialTrendData = financialTrends?.labels?.map((label, index) => ({
        month: label,
        income: financialTrends.income?.[index] || 0,
        expenses: financialTrends.expenses?.[index] || 0,
    })) || [];

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div>
                    <p className="text-xs uppercase tracking-wide text-gray-500">Reports & Analytics</p>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Reports & Analytics
                    </h2>
                </div>
            }
        >
            <Head title="Reports & Analytics" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Summary Cards */}
                    <div className="grid gap-4 md:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Animals</CardTitle>
                                <Activity className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {livestockStats?.total_animals || 0}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Crops</CardTitle>
                                <Activity className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {horticultureStats?.total_crops || 0}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Income</CardTitle>
                                <TrendingUp className="h-4 w-4 text-green-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-green-600">
                                    ${financialSummary?.income?.toLocaleString() || '0.00'}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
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
                            </CardContent>
                        </Card>
                    </div>

                    {/* Financial Trends Chart */}
                    {financialTrendData.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Financial Trends</CardTitle>
                                <CardDescription>Income vs Expenses over time</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={financialTrendData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="income" stroke="#22c55e" strokeWidth={2} name="Income" />
                                        <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} name="Expenses" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}

                    {/* Livestock Charts */}
                    <div className="grid gap-4 md:grid-cols-2">
                        {livestockTypeData.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Animals by Type</CardTitle>
                                    <CardDescription>Distribution of livestock types</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <PieChart>
                                            <Pie
                                                data={livestockTypeData}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                                outerRadius={80}
                                                fill="#8884d8"
                                                dataKey="value"
                                            >
                                                {livestockTypeData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}

                        {livestockTrendData.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Livestock Growth Trend</CardTitle>
                                    <CardDescription>Number of animals added over time</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <LineChart data={livestockTrendData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="month" />
                                            <YAxis />
                                            <Tooltip />
                                            <Line type="monotone" dataKey="animals" stroke="#8884d8" strokeWidth={2} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Crop Charts */}
                    <div className="grid gap-4 md:grid-cols-2">
                        {cropStatusData.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Crops by Status</CardTitle>
                                    <CardDescription>Current crop status distribution</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={cropStatusData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip />
                                            <Bar dataKey="value" fill="#22c55e" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}

                        {cropTrendData.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Crop Growth Trend</CardTitle>
                                    <CardDescription>Number of crops added over time</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <LineChart data={cropTrendData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="month" />
                                            <YAxis />
                                            <Tooltip />
                                            <Line type="monotone" dataKey="crops" stroke="#22c55e" strokeWidth={2} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Financial Category Breakdown */}
                    {financialCategoryData.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Financial Breakdown by Category</CardTitle>
                                <CardDescription>Income and expenses by category</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={400}>
                                    <BarChart data={financialCategoryData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="income" fill="#22c55e" name="Income" />
                                        <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}
            </div>
        </AuthenticatedLayout>
    );
}

