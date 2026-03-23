import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Building2, DollarSign, Package, Users, Warehouse } from 'lucide-react';

interface FarmDetails {
    id: number;
    name: string;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    timezone: string;
    currency: string;
    unit_system: string;
    is_active: boolean;
}

interface Stats {
    sales_total: number;
    sales_this_month: number;
    inventory_value: number;
    low_stock_count: number;
    animals_total: number;
    staff_count: number;
    customers_count: number;
    suppliers_count: number;
    income_total: number;
    expense_total: number;
    net_total: number;
}

interface AnimalBreakdownItem {
    type: string;
    count: number;
}

interface SaleItem {
    id: number;
    sale_number: string;
    sale_date: string;
    total_amount: number;
    status: string;
}

interface Props {
    farm: FarmDetails;
    stats: Stats;
    animalBreakdown: AnimalBreakdownItem[];
    recentSales: SaleItem[];
}

const money = (value: number, currency: string) =>
    new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: currency || 'USD',
        maximumFractionDigits: 2,
    }).format(value || 0);

export default function Show({ farm, stats, animalBreakdown, recentSales }: Props) {
    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link href={route('farms.index')}>
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Farm Overview</p>
                            <h2 className="text-xl font-semibold leading-tight text-gray-900">{farm.name}</h2>
                        </div>
                    </div>
                    <Link href={route('farms.edit', { farm: farm.id })}>
                        <Button variant="outline">Edit Farm</Button>
                    </Link>
                </div>
            }
        >
            <Head title={`${farm.name} Overview`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Total Sales</CardDescription>
                            <CardTitle className="text-2xl">{money(stats.sales_total, farm.currency)}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Sales This Month</CardDescription>
                            <CardTitle className="text-2xl">{money(stats.sales_this_month, farm.currency)}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Inventory Value</CardDescription>
                            <CardTitle className="text-2xl">{money(stats.inventory_value, farm.currency)}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Total Animals</CardDescription>
                            <CardTitle className="flex items-center gap-2 text-2xl">
                                <Package className="h-5 w-5 text-primary" />
                                {stats.animals_total}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Team Members</CardDescription>
                            <CardTitle className="flex items-center gap-2 text-2xl">
                                <Users className="h-5 w-5 text-primary" />
                                {stats.staff_count}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    <Card className="xl:col-span-2">
                        <CardHeader>
                            <CardTitle>Important Business Metrics</CardTitle>
                            <CardDescription>Key financial and operational figures for this farm.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                            <p><span className="text-gray-500">Income Total:</span> {money(stats.income_total, farm.currency)}</p>
                            <p><span className="text-gray-500">Expense Total:</span> {money(stats.expense_total, farm.currency)}</p>
                            <p><span className="text-gray-500">Net Total:</span> {money(stats.net_total, farm.currency)}</p>
                            <p><span className="text-gray-500">Low Stock Items:</span> {stats.low_stock_count}</p>
                            <p><span className="text-gray-500">Customers:</span> {stats.customers_count}</p>
                            <p><span className="text-gray-500">Suppliers:</span> {stats.suppliers_count}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Farm Profile</CardTitle>
                            <CardDescription>Basic farm settings and contact details.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <p className="flex items-center gap-2 font-medium"><Building2 className="h-4 w-4 text-primary" /> {farm.name}</p>
                            <p><span className="text-gray-500">Location:</span> {[farm.city, farm.country].filter(Boolean).join(', ') || 'Not set'}</p>
                            <p><span className="text-gray-500">Email:</span> {farm.email || '-'}</p>
                            <p><span className="text-gray-500">Phone:</span> {farm.phone || '-'}</p>
                            <p><span className="text-gray-500">Timezone:</span> {farm.timezone}</p>
                            <p><span className="text-gray-500">Currency:</span> {farm.currency}</p>
                            <p><span className="text-gray-500">Unit System:</span> {farm.unit_system}</p>
                            <p><span className="text-gray-500">Status:</span> {farm.is_active ? 'Active' : 'Inactive'}</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Warehouse className="h-5 w-5 text-primary" />
                                Livestock Breakdown
                            </CardTitle>
                            <CardDescription>Current livestock quantities by type.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {animalBreakdown.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No livestock data available.</p>
                            ) : (
                                <div className="space-y-2 text-sm">
                                    {animalBreakdown.map((item) => (
                                        <div key={item.type} className="flex items-center justify-between rounded border px-3 py-2">
                                            <span className="capitalize">{item.type}</span>
                                            <span className="font-semibold">{item.count}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <DollarSign className="h-5 w-5 text-primary" />
                                Recent Sales
                            </CardTitle>
                            <CardDescription>Latest transactions recorded for this farm.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {recentSales.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No sales recorded yet.</p>
                            ) : (
                                <div className="space-y-2 text-sm">
                                    {recentSales.map((sale) => (
                                        <div key={sale.id} className="rounded border px-3 py-2">
                                            <div className="flex items-center justify-between">
                                                <p className="font-medium">{sale.sale_number || `Sale #${sale.id}`}</p>
                                                <p>{money(Number(sale.total_amount), farm.currency)}</p>
                                            </div>
                                            <div className="mt-1 flex items-center justify-between text-xs text-gray-500">
                                                <span>{new Date(sale.sale_date).toLocaleDateString()}</span>
                                                <span className="capitalize">{sale.status}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

