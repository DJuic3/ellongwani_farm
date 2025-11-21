import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { ArrowLeft } from 'lucide-react';

interface SalaryLog {
    id: number;
    base_salary: number;
    adjustment_amount?: number;
    adjustment_type?: string;
    adjustment_reason?: string;
    effective_date: string;
    status: string;
    currency: string;
    notes?: string;
}

interface Props {
    salaryLog: SalaryLog;
}

export default function Edit({ salaryLog }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        base_salary: salaryLog.base_salary.toString(),
        adjustment_amount: salaryLog.adjustment_amount?.toString() || '',
        adjustment_type: salaryLog.adjustment_type || '',
        adjustment_reason: salaryLog.adjustment_reason || '',
        effective_date: salaryLog.effective_date,
        status: salaryLog.status,
        currency: salaryLog.currency,
        notes: salaryLog.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = {
            ...data,
            base_salary: parseFloat(data.base_salary),
            adjustment_amount: data.adjustment_amount ? parseFloat(data.adjustment_amount) : null,
        };
        put(`/salary-logs/${salaryLog.id}`, {
            data: formData,
        });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/salary-logs/${salaryLog.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Edit Salary Log
                    </h2>
                </div>
            }
        >
            <Head title="Edit Salary Log" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle>Update Salary Log</CardTitle>
                        <CardDescription>Modify salary information</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <Label htmlFor="base_salary">Base Salary *</Label>
                                <Input
                                    id="base_salary"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={data.base_salary}
                                    onChange={(e) => setData('base_salary', e.target.value)}
                                />
                                {errors.base_salary && (
                                    <p className="text-sm text-red-600 mt-1">{errors.base_salary}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="adjustment_amount">Adjustment Amount</Label>
                                    <Input
                                        id="adjustment_amount"
                                        type="number"
                                        step="0.01"
                                        value={data.adjustment_amount}
                                        onChange={(e) => setData('adjustment_amount', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="adjustment_type">Adjustment Type</Label>
                                    <Select
                                        value={data.adjustment_type}
                                        onValueChange={(value) => setData('adjustment_type', value)}
                                    >
                                        <SelectTrigger id="adjustment_type">
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="increase">Increase</SelectItem>
                                            <SelectItem value="decrease">Decrease</SelectItem>
                                            <SelectItem value="promotion">Promotion</SelectItem>
                                            <SelectItem value="demotion">Demotion</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="adjustment_reason">Adjustment Reason</Label>
                                <Textarea
                                    id="adjustment_reason"
                                    value={data.adjustment_reason}
                                    onChange={(e) => setData('adjustment_reason', e.target.value)}
                                    rows={2}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="effective_date">Effective Date *</Label>
                                    <Input
                                        id="effective_date"
                                        type="date"
                                        value={data.effective_date}
                                        onChange={(e) => setData('effective_date', e.target.value)}
                                    />
                                    {errors.effective_date && (
                                        <p className="text-sm text-red-600 mt-1">{errors.effective_date}</p>
                                    )}
                                </div>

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
                                            <SelectItem value="draft">Draft</SelectItem>
                                            <SelectItem value="pending_approval">Pending Approval</SelectItem>
                                            <SelectItem value="approved">Approved</SelectItem>
                                            <SelectItem value="rejected">Rejected</SelectItem>
                                            <SelectItem value="active">Active</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="currency">Currency</Label>
                                <Select
                                    value={data.currency}
                                    onValueChange={(value) => setData('currency', value)}
                                >
                                    <SelectTrigger id="currency">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="USD">USD</SelectItem>
                                        <SelectItem value="ZIG">ZIG</SelectItem>
                                        <SelectItem value="EUR">EUR</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href={`/salary-logs/${salaryLog.id}`}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Updating...' : 'Update Salary Log'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

