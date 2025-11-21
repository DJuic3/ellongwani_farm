import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { 
    TrendingUp, TrendingDown, DollarSign, Package, 
    BarChart3, PieChart, Download, Calendar,
    ShoppingCart, Users, Coins, Warehouse,
    Heart, Sprout
} from 'lucide-react';
import { useState } from 'react';
import {
    ResponsiveContainer,
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart as RechartsPieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

interface Props {
    salesReports?: any;
    financialReports?: any;
    inventoryReports?: any;
    livestockReports?: any;
    cropReports?: any;
    startDate: string;
    endDate: string;
    noFarm?: boolean;
}

export default function ReportsIndex({
    salesReports = {},
    financialReports = {},
    inventoryReports = {},
    livestockReports = {},
    cropReports = {},
    startDate,
    endDate,
    noFarm = false,
}: Props) {
    const [localStartDate, setLocalStartDate] = useState(startDate);
    const [localEndDate, setLocalEndDate] = useState(endDate);

    // Helper function to safely format numbers
    const formatCurrency = (value: any): string => {
        const num = typeof value === 'string' ? parseFloat(value) : (value || 0);
        return isNaN(num) ? '0.00' : num.toFixed(2);
    };

    // Helper function to format numbers with specified decimal places
    const formatNumber = (value: any, decimals: number = 2): string => {
        const num = typeof value === 'string' ? parseFloat(value) : (value || 0);
        if (isNaN(num)) return '0';
        // If it's a whole number, don't show decimals
        if (decimals === 0 || num % 1 === 0) {
            return num.toLocaleString();
        }
        return num.toLocaleString(undefined, { 
            minimumFractionDigits: 0, 
            maximumFractionDigits: decimals 
        });
    };

    const applyDateFilter = () => {
        router.get('/reports', {
            start_date: localStartDate,
            end_date: localEndDate,
        }, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const exportReport = (reportType: string) => {
        const url = `/reports/export/${reportType}?start_date=${localStartDate}&end_date=${localEndDate}`;
        window.open(url, '_blank');
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Reports" />
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">Please select a farm to view reports.</p>
                    </CardContent>
                </Card>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Analytics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Reports & Analytics
                        </h2>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2">
                            <Input
                                type="date"
                                value={localStartDate}
                                onChange={(e) => setLocalStartDate(e.target.value)}
                                className="w-40"
                            />
                            <span className="text-sm text-gray-500">to</span>
                            <Input
                                type="date"
                                value={localEndDate}
                                onChange={(e) => setLocalEndDate(e.target.value)}
                                className="w-40"
                            />
                            <Button onClick={applyDateFilter} size="sm">
                                <Calendar className="h-4 w-4 mr-2" />
                                Apply
                            </Button>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Reports & Analytics" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <Tabs defaultValue="sales" className="w-full">
                    <TabsList className="grid w-full grid-cols-5">
                        <TabsTrigger value="sales">
                            <ShoppingCart className="h-4 w-4 mr-2" />
                            Sales
                        </TabsTrigger>
                        <TabsTrigger value="financial">
                            <DollarSign className="h-4 w-4 mr-2" />
                            Financial
                        </TabsTrigger>
                        <TabsTrigger value="inventory">
                            <Warehouse className="h-4 w-4 mr-2" />
                            Inventory
                        </TabsTrigger>
                        <TabsTrigger value="livestock">
                            <Heart className="h-4 w-4 mr-2" />
                            Livestock
                        </TabsTrigger>
                        <TabsTrigger value="crops">
                            <Sprout className="h-4 w-4 mr-2" />
                            Crops
                        </TabsTrigger>
                    </TabsList>

                    {/* SALES REPORTS */}
                    <TabsContent value="sales" className="space-y-6">
                        <div className="flex justify-end">
                            <Button onClick={() => exportReport('sales')} variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                Export Sales Report
                            </Button>
                        </div>

                        {/* Sales Summary Cards */}
                        <div className="grid gap-4 md:grid-cols-4">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Sales</CardDescription>
                                    <CardTitle className="text-3xl">
                                        ${salesReports?.summary?.total_sales?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Transactions</CardDescription>
                                    <CardTitle className="text-3xl">{salesReports?.summary?.total_count || 0}</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Gross Profit</CardDescription>
                                    <CardTitle className="text-3xl text-green-600">
                                        ${salesReports?.summary?.gross_profit?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Profit Margin</CardDescription>
                                    <CardTitle className="text-3xl">
                                        {salesReports?.summary?.margin_percentage || 0}%
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>

                        {/* Sales by Product */}
                        {salesReports?.by_product && salesReports.by_product.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Top Selling Products</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Product</TableHead>
                                                <TableHead>Quantity Sold</TableHead>
                                                <TableHead>Total Revenue</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {salesReports.by_product.map((item: any, idx: number) => (
                                                <TableRow key={idx}>
                                                    <TableCell>{item.item_name}</TableCell>
                                                    <TableCell>{formatNumber(item.total_quantity, 2)}</TableCell>
                                                    <TableCell>${formatCurrency(item.total_revenue)}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        )}

                        {/* Sales by Customer */}
                        {salesReports?.by_customer && salesReports.by_customer.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Top Customers</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Customer</TableHead>
                                                <TableHead>Total Spent</TableHead>
                                                <TableHead>Transactions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {salesReports.by_customer.map((item: any, idx: number) => (
                                                <TableRow key={idx}>
                                                    <TableCell>{item.customer?.name || 'Walk-in'}</TableCell>
                                                    <TableCell>${formatCurrency(item.total_sales)}</TableCell>
                                                    <TableCell>{item.transaction_count}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        )}

                        {/* Daily Sales Trend */}
                        {salesReports?.daily_trend && salesReports.daily_trend.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Daily Sales Trend</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <LineChart data={salesReports.daily_trend}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="date" />
                                            <YAxis />
                                            <Tooltip />
                                            <Line type="monotone" dataKey="total" stroke="#8884d8" strokeWidth={2} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    {/* FINANCIAL REPORTS */}
                    <TabsContent value="financial" className="space-y-6">
                        <div className="flex justify-end">
                            <Button onClick={() => exportReport('financial')} variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                Export Financial Report
                            </Button>
                        </div>

                        {/* Financial Summary */}
                        <div className="grid gap-4 md:grid-cols-4">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Income</CardDescription>
                                    <CardTitle className="text-3xl text-green-600">
                                        ${financialReports?.summary?.total_income?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Expenses</CardDescription>
                                    <CardTitle className="text-3xl text-red-600">
                                        ${financialReports?.summary?.total_expenses?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Net Profit</CardDescription>
                                    <CardTitle className={`text-3xl ${(financialReports?.summary?.net_profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        ${financialReports?.summary?.net_profit?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Profit Margin</CardDescription>
                                    <CardTitle className="text-3xl">
                                        {financialReports?.summary?.profit_margin || 0}%
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>

                        {/* Expenses by Category */}
                        {financialReports?.expenses_by_category && financialReports.expenses_by_category.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Expenses by Category</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={financialReports.expenses_by_category}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="category" />
                                            <YAxis />
                                            <Tooltip />
                                            <Bar dataKey="total" fill="#ef4444" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}

                        {/* Monthly Trends */}
                        {financialReports?.monthly_trends && financialReports.monthly_trends.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Monthly Financial Trends</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <LineChart data={financialReports.monthly_trends}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="period" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Line type="monotone" dataKey="income" stroke="#22c55e" strokeWidth={2} name="Income" />
                                            <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} name="Expenses" />
                                            <Line type="monotone" dataKey="profit" stroke="#3b82f6" strokeWidth={2} name="Profit" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    {/* INVENTORY REPORTS */}
                    <TabsContent value="inventory" className="space-y-6">
                        <div className="flex justify-end">
                            <Button onClick={() => exportReport('inventory')} variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                Export Inventory Report
                            </Button>
                        </div>

                        {/* Inventory Summary */}
                        <div className="grid gap-4 md:grid-cols-4">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Items</CardDescription>
                                    <CardTitle className="text-3xl">{inventoryReports?.summary?.total_items || 0}</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Value</CardDescription>
                                    <CardTitle className="text-3xl">
                                        ${formatCurrency(inventoryReports?.summary?.total_value)}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Low Stock Items</CardDescription>
                                    <CardTitle className="text-3xl text-amber-600">
                                        {inventoryReports?.summary?.low_stock_count || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Out of Stock</CardDescription>
                                    <CardTitle className="text-3xl text-red-600">
                                        {inventoryReports?.summary?.out_of_stock_count || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>

                        {/* Items Sold */}
                        {inventoryReports?.items_sold && inventoryReports.items_sold.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Top Selling Items</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Item</TableHead>
                                                <TableHead>Quantity Sold</TableHead>
                                                <TableHead>Total Revenue</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {inventoryReports.items_sold.map((item: any, idx: number) => (
                                                <TableRow key={idx}>
                                                    <TableCell>{item.item_name}</TableCell>
                                                    <TableCell>{formatNumber(item.total_sold, 2)}</TableCell>
                                                    <TableCell>${formatCurrency(item.total_revenue)}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        )}

                        {/* Low Stock Items */}
                        {inventoryReports?.low_stock_items && inventoryReports.low_stock_items.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Low Stock Items</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Item</TableHead>
                                                <TableHead>Current Stock</TableHead>
                                                <TableHead>Minimum Level</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {inventoryReports.low_stock_items.map((item: any, idx: number) => (
                                                <TableRow key={idx}>
                                                    <TableCell>{item.name}</TableCell>
                                                    <TableCell>{formatNumber(item.quantity, 2)}</TableCell>
                                                    <TableCell>{formatNumber(item.minimum_stock_level, 2)}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    {/* LIVESTOCK REPORTS */}
                    <TabsContent value="livestock" className="space-y-6">
                        <div className="flex justify-end">
                            <Button onClick={() => exportReport('livestock')} variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                Export Livestock Report
                            </Button>
                        </div>

                        {/* Livestock Summary */}
                        <div className="grid gap-4 md:grid-cols-4">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Animals</CardDescription>
                                    <CardTitle className="text-3xl">{livestockReports?.summary?.total_animals || 0}</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Health Records</CardDescription>
                                    <CardTitle className="text-3xl">{livestockReports?.health?.total_records || 0}</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Production Records</CardDescription>
                                    <CardTitle className="text-3xl">{livestockReports?.production?.total_records || 0}</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Feed Cost</CardDescription>
                                    <CardTitle className="text-3xl">
                                        ${formatCurrency(livestockReports?.feeding?.total_cost)}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>

                        {/* Production by Type */}
                        {livestockReports?.production?.by_type && livestockReports.production.by_type.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Production by Type</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Type</TableHead>
                                                <TableHead>Total Quantity</TableHead>
                                                <TableHead>Records</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {livestockReports.production.by_type.map((item: any, idx: number) => (
                                                <TableRow key={idx}>
                                                    <TableCell className="capitalize">{item.type}</TableCell>
                                                    <TableCell>{formatNumber(item.total_quantity, 2)}</TableCell>
                                                    <TableCell>{item.count}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    {/* CROP REPORTS */}
                    <TabsContent value="crops" className="space-y-6">
                        <div className="flex justify-end">
                            <Button onClick={() => exportReport('crops')} variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                Export Crops Report
                            </Button>
                        </div>

                        {/* Crop Summary */}
                        <div className="grid gap-4 md:grid-cols-4">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Crops</CardDescription>
                                    <CardTitle className="text-3xl">{cropReports?.summary?.total_crops || 0}</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Area</CardDescription>
                                    <CardTitle className="text-3xl">{formatNumber(cropReports?.summary?.total_area, 2)} ha</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Yield</CardDescription>
                                    <CardTitle className="text-3xl">{formatNumber(cropReports?.yield?.total_yield, 2)}</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Water Used</CardDescription>
                                    <CardTitle className="text-3xl">{formatNumber(cropReports?.irrigation?.total_water, 0)} L</CardTitle>
                                </CardHeader>
                            </Card>
                        </div>

                        {/* Yield by Crop */}
                        {cropReports?.yield?.by_crop && cropReports.yield.by_crop.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Yield by Crop</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Crop</TableHead>
                                                <TableHead>Total Yield</TableHead>
                                                <TableHead>Harvests</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {cropReports.yield.by_crop.map((item: any, idx: number) => (
                                                <TableRow key={idx}>
                                                    <TableCell>{item.crop?.name || 'Unknown'}</TableCell>
                                                    <TableCell>{formatNumber(item.total_yield, 2)}</TableCell>
                                                    <TableCell>{item.count}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </AuthenticatedLayout>
    );
}
