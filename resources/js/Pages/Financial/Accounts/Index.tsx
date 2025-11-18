import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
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
}

interface Props {
    accounts: PaginatedData<Account>;
    noFarm?: boolean;
}

export default function Index({ accounts, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this account?')) {
            router.delete(`/accounts/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Financial Accounts
                    </h2>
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
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view financial accounts.
                        </p>
                    </CardContent>
                </Card>
            ) : (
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
                                                <span className={account.current_balance < 0 ? 'text-red-600' : ''}>
                                                    {account.currency} {account.current_balance.toLocaleString()}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {account.is_active ? (
                                                    <span className="px-2 py-1 text-xs rounded bg-green-100 text-green-800">
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="px-2 py-1 text-xs rounded bg-gray-100 text-gray-800">
                                                        Inactive
                                                    </span>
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
            )}
        </AuthenticatedLayout>
    );
}

