import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { ArrowLeft } from 'lucide-react';

interface EmployeeLoan {
    id: number;
    loan_number: string;
    status: string;
    total_paid?: number;
    remaining_balance?: number;
    notes?: string;
}

interface Props {
    loan: EmployeeLoan;
}

export default function Edit({ loan }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        status: loan.status,
        total_paid: loan.total_paid?.toString() || '',
        remaining_balance: loan.remaining_balance?.toString() || '',
        notes: loan.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = {
            ...data,
            total_paid: data.total_paid ? parseFloat(data.total_paid) : null,
            remaining_balance: data.remaining_balance ? parseFloat(data.remaining_balance) : null,
        };
        put(`/employee-loans/${loan.id}`, {
            data: formData,
        });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/employee-loans/${loan.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Edit Loan
                    </h2>
                </div>
            }
        >
            <Head title="Edit Loan" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle>Update Loan</CardTitle>
                        <CardDescription>{loan.loan_number}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <Label htmlFor="status">Status *</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) => setData('status', value)}
                                >
                                    <SelectTrigger id="status">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="approved">Approved</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="paid">Paid</SelectItem>
                                        <SelectItem value="defaulted">Defaulted</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.status && (
                                    <p className="text-sm text-red-600 mt-1">{errors.status}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="total_paid">Total Paid</Label>
                                    <Input
                                        id="total_paid"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.total_paid}
                                        onChange={(e) => setData('total_paid', e.target.value)}
                                        placeholder="0.00"
                                    />
                                    {errors.total_paid && (
                                        <p className="text-sm text-red-600 mt-1">{errors.total_paid}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="remaining_balance">Remaining Balance</Label>
                                    <Input
                                        id="remaining_balance"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.remaining_balance}
                                        onChange={(e) => setData('remaining_balance', e.target.value)}
                                        placeholder="0.00"
                                    />
                                    {errors.remaining_balance && (
                                        <p className="text-sm text-red-600 mt-1">{errors.remaining_balance}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    rows={4}
                                />
                                {errors.notes && (
                                    <p className="text-sm text-red-600 mt-1">{errors.notes}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href={`/employee-loans/${loan.id}`}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Updating...' : 'Update Loan'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

