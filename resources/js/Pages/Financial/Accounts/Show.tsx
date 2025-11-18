import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, DollarSign, Building2 } from 'lucide-react';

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
    transactions: Array<{ id: number; amount: number; type: string }>;
}

interface Props {
    account: Account;
}

export default function Show({ account }: Props) {
    return (
        <AuthenticatedLayout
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
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <DollarSign className="h-4 w-4" />
                                Current Balance
                            </p>
                            <p className={`text-lg font-semibold ${
                                account.current_balance < 0 ? 'text-red-600' : ''
                            }`}>
                                {account.currency} {account.current_balance.toLocaleString()}
                            </p>
                        </div>
                        {account.transactions && account.transactions.length > 0 && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Recent Transactions</p>
                                <p className="text-lg">{account.transactions.length} transaction(s)</p>
                            </div>
                        )}
                        {account.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{account.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

