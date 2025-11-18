import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, TrendingUp, TrendingDown } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Transaction {
    id: number;
    transaction_date: string;
    type: string;
    category: string;
    description: string;
    amount: number;
    currency: string;
    payment_method: string;
    financial_account?: { name: string };
    supplier?: { name: string };
    customer?: { name: string };
}

interface Summary {
    income: number;
    expenses: number;
    profit: number;
}

interface Props {
    transactions: PaginatedData<Transaction>;
    summary: Summary;
    noFarm?: boolean;
}

export default function Index({ transactions, summary, noFarm }: Props) {
    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Financial Transactions
                    </h2>
                    <Link href="/transactions/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Transaction
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Transactions" />

            <Head title="Transactions" />

            {noFarm ? (
                <div className="px-4 py-12 sm:px-6 lg:px-8">
                    <Card className="max-w-3xl">
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view transactions.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                        {/* Summary Cards */}
                        <div className="grid gap-4 md:grid-cols-3">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Income</CardTitle>
                                    <TrendingUp className="h-4 w-4 text-green-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-green-600">
                                        ${summary.income.toLocaleString()}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Expenses</CardTitle>
                                    <TrendingDown className="h-4 w-4 text-red-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-red-600">
                                        ${summary.expenses.toLocaleString()}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Profit</CardTitle>
                                    {summary.profit >= 0 ? (
                                        <TrendingUp className="h-4 w-4 text-green-600" />
                                    ) : (
                                        <TrendingDown className="h-4 w-4 text-red-600" />
                                    )}
                                </CardHeader>
                                <CardContent>
                                    <div className={`text-2xl font-bold ${
                                        summary.profit >= 0 ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                        ${summary.profit.toLocaleString()}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                    {/* Transactions Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Transaction History</CardTitle>
                            <CardDescription>
                                All financial transactions for the current period
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Account</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transactions.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                                No transactions found. Create your first transaction to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        transactions.data.map((transaction) => (
                                            <TableRow key={transaction.id}>
                                                <TableCell>
                                                    {new Date(transaction.transaction_date).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        transaction.type === 'income'
                                                            ? 'bg-green-100 text-green-800'
                                                            : transaction.type === 'expense'
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-blue-100 text-blue-800'
                                                    }`}>
                                                        {transaction.type}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="capitalize">{transaction.category}</TableCell>
                                                <TableCell>
                                                    {transaction.description?.startsWith('Sale #') ? (
                                                        <>
                                                            <Link
                                                                href={`/sales/${transaction.description.replace('Sale #', '')}`}
                                                                className="text-primary hover:underline font-semibold"
                                                            >
                                                                {transaction.description.replace('Sale #', '').trim()}
                                                            </Link>
                                                            <span className="text-gray-500 text-sm ml-2">
                                                                ({transaction.description})
                                                            </span>
                                                        </>
                                                    ) : (
                                                        transaction.description
                                                    )}
                                                </TableCell>
                                                <TableCell className={`font-semibold ${
                                                    transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                    {transaction.type === 'income' ? '+' : '-'}
                                                    ${transaction.amount.toLocaleString()} {transaction.currency}
                                                </TableCell>
                                                <TableCell>{transaction.financial_account?.name || '-'}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>

                            {transactions.links && transactions.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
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
                </div>
            )}
        </AuthenticatedLayout>
    );
}

