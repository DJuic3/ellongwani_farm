import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Budget {
    id: number;
    name: string;
    fiscal_year: number;
    period: string;
    total_budget: number;
    spent_amount: number;
    currency: string;
    status: string;
    start_date: string;
    end_date: string;
}

interface Props {
    budgets: PaginatedData<Budget>;
    noFarm?: boolean;
}

export default function Index({ budgets, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this budget?')) {
            router.delete(`/budgets/${id}`);
        }
    };

    const getSpentPercentage = (spent: number, total: number) => {
        if (total === 0) return 0;
        return ((spent / total) * 100).toFixed(1);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Budgets
                    </h2>
                    <Link href="/budgets/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Budget
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Budgets" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view budgets.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Financial Budgets</CardTitle>
                        <CardDescription>
                            Manage budgets and forecasting
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Fiscal Year</TableHead>
                                    <TableHead>Period</TableHead>
                                    <TableHead>Total Budget</TableHead>
                                    <TableHead>Spent</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {budgets.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No budgets found. Create your first budget to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    budgets.data.map((budget) => {
                                        const spentPercent = getSpentPercentage(budget.spent_amount, budget.total_budget);
                                        return (
                                            <TableRow key={budget.id}>
                                                <TableCell className="font-medium">{budget.name}</TableCell>
                                                <TableCell>{budget.fiscal_year}</TableCell>
                                                <TableCell>
                                                    <span className="text-sm capitalize">{budget.period}</span>
                                                </TableCell>
                                                <TableCell>
                                                    {budget.currency} {budget.total_budget.toLocaleString()}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span>
                                                            {budget.currency} {budget.spent_amount.toLocaleString()}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            ({spentPercent}%)
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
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
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/budgets/${budget.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/budgets/${budget.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(budget.id)}
                                                        >
                                                            <Trash2 className="h-4 w-4 text-red-600" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>

                        {budgets.links && budgets.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {budgets.from} to {budgets.to} of {budgets.total} records
                                </div>
                                <div className="flex gap-2">
                                    {budgets.links.map((link, index) => (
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

