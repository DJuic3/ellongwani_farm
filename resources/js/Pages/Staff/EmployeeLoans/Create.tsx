import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { ArrowLeft } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface Props {
    staff: Staff[];
}

export default function Create({ staff = [] }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        staff_id: '',
        loan_amount: '',
        interest_rate: '',
        repayment_period_months: '',
        loan_purpose: '',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/employee-loans');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/employee-loans">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Create Loan Application
                    </h2>
                </div>
            }
        >
            <Head title="Create Loan Application" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>New Loan Application</CardTitle>
                        <CardDescription>Create a new employee loan application</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <Label htmlFor="staff_id">Employee *</Label>
                                <Select
                                    value={data.staff_id}
                                    onValueChange={(value) => setData('staff_id', value)}
                                >
                                    <SelectTrigger id="staff_id">
                                        <SelectValue placeholder="Select employee" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {staff.map((s) => (
                                            <SelectItem key={s.id} value={s.id.toString()}>
                                                {s.first_name} {s.last_name} ({s.employee_id})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.staff_id && (
                                    <p className="text-sm text-red-600 mt-1">{errors.staff_id}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <Label htmlFor="loan_amount">Loan Amount *</Label>
                                    <Input
                                        id="loan_amount"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.loan_amount}
                                        onChange={(e) => setData('loan_amount', e.target.value)}
                                        placeholder="0.00"
                                    />
                                    {errors.loan_amount && (
                                        <p className="text-sm text-red-600 mt-1">{errors.loan_amount}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="interest_rate">Interest Rate (%)</Label>
                                    <Input
                                        id="interest_rate"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        value={data.interest_rate}
                                        onChange={(e) => setData('interest_rate', e.target.value)}
                                        placeholder="0.00"
                                    />
                                    {errors.interest_rate && (
                                        <p className="text-sm text-red-600 mt-1">{errors.interest_rate}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="repayment_period_months">Repayment Period (Months) *</Label>
                                    <Input
                                        id="repayment_period_months"
                                        type="number"
                                        min="1"
                                        value={data.repayment_period_months}
                                        onChange={(e) => setData('repayment_period_months', e.target.value)}
                                        placeholder="12"
                                    />
                                    {errors.repayment_period_months && (
                                        <p className="text-sm text-red-600 mt-1">{errors.repayment_period_months}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="loan_purpose">Loan Purpose *</Label>
                                <Textarea
                                    id="loan_purpose"
                                    value={data.loan_purpose}
                                    onChange={(e) => setData('loan_purpose', e.target.value)}
                                    rows={3}
                                    placeholder="Describe the purpose of the loan..."
                                />
                                {errors.loan_purpose && (
                                    <p className="text-sm text-red-600 mt-1">{errors.loan_purpose}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    rows={3}
                                />
                                {errors.notes && (
                                    <p className="text-sm text-red-600 mt-1">{errors.notes}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href="/employee-loans">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Creating...' : 'Create Loan Application'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

