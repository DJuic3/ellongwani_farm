import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { ArrowLeft, Edit, DollarSign, Building2, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Account {
    id: number;
    account_name: string;
    account_type: string;
    account_number: string;
    bank_name: string;
    currency: string;
    opening_balance: number;
    current_balance: number;
    is_active: boolean;
    notes: string;
}

interface Props {
    account: Account;
    calculatedBalance: number;
    transactions: PaginatedData<{
        id: number;
        transaction_date: string;
        description: string;
        type: 'income' | 'expense' | 'transfer';
        amount: number;
        currency: string;
        reference_number?: string;
        sale_reference?: string | null;
        sale_id?: number | null;
        created_by?: number;
    }>;
    inventorySummary?: {
        initial: number;
        removed: number;
        balance: number;
        currency: string;
    } | null;
}

const getSaleLink = (transaction: Props['transactions']['data'][number]) => {
    if (transaction.sale_id && transaction.sale_reference) {
        return (
            <Link
                href={`/sales/${transaction.sale_id}`}
                className="text-primary hover:underline font-semibold"
            >
                {transaction.sale_reference}
            </Link>
        );
    }

    return transaction.reference_number || '-';
};

const renderDescription = (transaction: Props['transactions']['data'][number]) => {
    if (transaction.sale_id && transaction.sale_reference) {
        const token = `Sale #${transaction.sale_reference}`;
        const description = transaction.description || token;
        if (description.includes(token)) {
            const [before, after] = description.split(token);
            return (
                <span>
                    {before}
                    <Link href={`/sales/${transaction.sale_id}`} className="text-primary hover:underline font-semibold">
                        {token}
                    </Link>
                    {after}
                </span>
            );
        }

        return (
            <span>
                {description}{' '}
                <Link href={`/sales/${transaction.sale_id}`} className="text-primary hover:underline font-semibold">
                    ({token})
                </Link>
            </span>
        );
    }

    return transaction.description || '-';
};

export default function Show({ account, calculatedBalance, transactions, inventorySummary }: Props) {
    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/accounts">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Account - {account.account_name}
                        </h2>
                    </div>
                    <Link href={`/accounts/${account.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Account: ${account.account_name}`} />

            {inventorySummary && (
                <div className="grid gap-4 md:grid-cols-3 mb-6">
                    <Card className="border-0 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 text-white shadow-lg">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-blue-100">Initial Inventory Value</CardDescription>
                            <CardTitle className="text-3xl font-bold text-white">
                                {inventorySummary.currency}{' '}
                                {inventorySummary.initial.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card className="border-0 bg-gradient-to-br from-rose-500 via-red-500 to-pink-500 text-white shadow-lg">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-rose-100">Value Sold/Removed</CardDescription>
                            <CardTitle className="text-3xl font-bold text-white">
                                {inventorySummary.currency}{' '}
                                {inventorySummary.removed.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-emerald-100">Current Inventory Balance</CardDescription>
                            <CardTitle className="text-3xl font-bold text-white">
                                {inventorySummary.currency}{' '}
                                {inventorySummary.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                </div>
            )}

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Account Details</CardTitle>
                    <CardDescription>Financial account information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Account Name</p>
                            <p className="text-lg font-semibold">{account.account_name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Account Type</p>
                            <p className="text-lg capitalize">{account.account_type}</p>
                        </div>
                        {account.bank_name && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Building2 className="h-4 w-4" />
                                    Bank/Institution
                                </p>
                                <p className="text-lg">{account.bank_name}</p>
                            </div>
                        )}
                        {account.account_number && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Account Number</p>
                                <p className="text-lg">{account.account_number}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Currency</p>
                            <p className="text-lg">{account.currency}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            {account.is_active ? (
                                <span className="px-2 py-1 text-xs rounded bg-green-100 text-green-800">
                                    Active
                                </span>
                            ) : (
                                <span className="px-2 py-1 text-xs rounded bg-gray-100 text-gray-800">
                                    Inactive
                                </span>
                            )}
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Opening Balance</p>
                            <p className="text-lg">
                                {account.currency} {account.opening_balance.toLocaleString()}
                            </p>
                        </div>
                        <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <DollarSign className="h-4 w-4" />
                                Current Balance (stored)
                            </p>
                            <p className={`text-lg font-semibold ${account.current_balance < 0 ? 'text-red-600' : ''}`}>
                                {account.currency} {account.current_balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </p>
                        </div>
                        <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Activity className="h-4 w-4" />
                                Calculated Balance (transactions)
                            </p>
                            <p className={`text-lg font-semibold ${calculatedBalance < 0 ? 'text-red-600' : ''}`}>
                                {account.currency} {calculatedBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </p>
                            </div>
                        {account.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{account.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>Account Activity</CardTitle>
                    <CardDescription>Transactions affecting this account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Reference</TableHead>
                                <TableHead>Sale</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                        No transactions found for this account.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                transactions.data.map((transaction) => (
                                    <TableRow key={transaction.id}>
                                        <TableCell>{new Date(transaction.transaction_date).toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            <span
                                                className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded ${
                                                    transaction.type === 'income'
                                                        ? 'bg-green-100 text-green-800'
                                                        : transaction.type === 'expense'
                                                        ? 'bg-red-100 text-red-800'
                                                        : 'bg-blue-100 text-blue-800'
                                                }`}
                                            >
                                                {transaction.type === 'income' ? (
                                                    <TrendingUp className="h-3 w-3" />
                                                ) : transaction.type === 'expense' ? (
                                                    <TrendingDown className="h-3 w-3" />
                                                ) : (
                                                    <Activity className="h-3 w-3" />
                                                )}
                                                {transaction.type}
                                            </span>
                                        </TableCell>
                                        <TableCell>{renderDescription(transaction)}</TableCell>
                                        <TableCell className={`font-semibold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                            {transaction.type === 'income' ? '+' : '-'}
                                            {transaction.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}{' '}
                                            {transaction.currency}
                                        </TableCell>
                                        <TableCell>{transaction.reference_number || '-'}</TableCell>
                                        <TableCell>{getSaleLink(transaction)}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>

                    {transactions.links && transactions.links.length > 3 && (
                        <div className="flex items-center justify-between">
                            <div className="text-sm text-muted-foreground">
                                Showing {transactions.from} to {transactions.to} of {transactions.total} transactions
                            </div>
                            <div className="flex gap-2">
                                {transactions.links.map((link, index) => (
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
        </AuthenticatedLayout>
    );
}

