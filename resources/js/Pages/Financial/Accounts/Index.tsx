import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Badge } from '@/Components/ui/badge';
import { Plus, Eye, Edit, Trash2, DollarSign, PiggyBank, Wallet, BarChart3, Activity } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Account {
    id: number;
    account_name: string;
    account_type: string;
    account_number: string;
    bank_name: string;
    currency: string;
    current_balance: number;
    is_active: boolean;
    calculated_balance?: number;
}

interface Summary {
    total_accounts: number;
    active_accounts: number;
    cash_balance: number;
    sales_revenue: number;
    inventory_value: number;
    cogs: number;
}

interface Stats {
    total_accounts: number;
    active_accounts: number;
    cash_balance: number;
    sales_revenue: number;
    inventory_value: number;
    cogs: number;
    by_type: Record<string, number>;
}

interface Props {
    accounts: PaginatedData<Account>;
    noFarm?: boolean;
    summary?: Summary;
    stats?: Stats;
}

export default function Index({ accounts, noFarm, summary, stats }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this account?')) {
            router.delete(`/accounts/${id}`);
        }
    };

    const displayStats = stats || summary;

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Financial Accounts
                        </h2>
                    </div>
                    <Link href="/accounts/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Account
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Financial Accounts" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view financial accounts.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {displayStats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                            <Card className="border-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-indigo-100">Total Accounts</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <BarChart3 className="h-6 w-6" />
                                        {displayStats.total_accounts || 0}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-indigo-100">
                                    Active: {displayStats.active_accounts || 0}
                                </CardContent>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Cash on Hand</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Wallet className="h-6 w-6" />
                                        ${(displayStats.cash_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Sales Revenue</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <DollarSign className="h-6 w-6" />
                                        ${(displayStats.sales_revenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Inventory Value</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <PiggyBank className="h-6 w-6" />
                                        ${(displayStats.inventory_value || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-rose-500 via-red-500 to-pink-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-rose-100">Cost of Goods Sold</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Activity className="h-6 w-6" />
                                        ${(displayStats.cogs || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Financial Accounts</CardTitle>
                            <CardDescription>
                                Manage bank and financial accounts
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Account Name</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Bank/Institution</TableHead>
                                        <TableHead>Account Number</TableHead>
                                        <TableHead>Balance</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {accounts.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No accounts found. Create your first account to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        accounts.data.map((account) => (
                                            <TableRow key={account.id}>
                                                <TableCell className="font-medium">{account.account_name}</TableCell>
                                                <TableCell>
                                                    <span className="text-sm capitalize">{account.account_type}</span>
                                                </TableCell>
                                                <TableCell>{account.bank_name || '-'}</TableCell>
                                                <TableCell>{account.account_number || '-'}</TableCell>
                                                <TableCell>
                                                    <span className={(account.calculated_balance ?? account.current_balance) < 0 ? 'text-red-600' : ''}>
                                                        {account.currency}{' '}
                                                        {(account.calculated_balance ?? account.current_balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    {account.is_active ? (
                                                        <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                                            Active
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="outline">Inactive</Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/accounts/${account.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/accounts/${account.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(account.id)}
                                                        >
                                                            <Trash2 className="h-4 w-4 text-red-600" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>

                            {accounts.links && accounts.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {accounts.from} to {accounts.to} of {accounts.total} records
                                    </div>
                                    <div className="flex gap-2">
                                        {accounts.links.map((link, index) => (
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
