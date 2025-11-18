import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Calendar, DollarSign } from 'lucide-react';

interface Budget {
    id: number;
    name: string;
    description: string;
    fiscal_year: number;
    period: string;
    total_budget: number;
    spent_amount: number;
    currency: string;
    status: string;
    start_date: string;
    end_date: string;
    notes: string;
}

interface Props {
    budget: Budget;
}

export default function Show({ budget }: Props) {
    const remaining = budget.total_budget - budget.spent_amount;
    const spentPercent = budget.total_budget > 0 ? ((budget.spent_amount / budget.total_budget) * 100).toFixed(1) : '0';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/budgets">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Budget - {budget.name}
                        </h2>
                    </div>
                    <Link href={`/budgets/${budget.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Budget: ${budget.name}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Budget Details</CardTitle>
                    <CardDescription>Financial budget and forecasting information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Budget Name</p>
                            <p className="text-lg font-semibold">{budget.name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Fiscal Year</p>
                            <p className="text-lg">{budget.fiscal_year}</p>
                        </div>
                        {budget.description && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Description</p>
                                <p className="text-lg">{budget.description}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Period</p>
                            <p className="text-lg capitalize">{budget.period}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                budget.status === 'active' 
                                    ? 'bg-green-100 text-green-800'
                                    : budget.status === 'completed'
                                    ? 'bg-blue-100 text-blue-800'
                                    : budget.status === 'cancelled'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {budget.status}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Start Date
                            </p>
                            <p className="text-lg">{new Date(budget.start_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                End Date
                            </p>
                            <p className="text-lg">{new Date(budget.end_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <DollarSign className="h-4 w-4" />
                                Total Budget
                            </p>
                            <p className="text-lg font-semibold">
                                {budget.currency} {budget.total_budget.toLocaleString()}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Spent Amount</p>
                            <p className="text-lg">
                                {budget.currency} {budget.spent_amount.toLocaleString()} ({spentPercent}%)
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Remaining</p>
                            <p className={`text-lg font-semibold ${
                                remaining < 0 ? 'text-red-600' : 'text-green-600'
                            }`}>
                                {budget.currency} {remaining.toLocaleString()}
                            </p>
                        </div>
                        {budget.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{budget.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

