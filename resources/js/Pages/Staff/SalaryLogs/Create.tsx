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
    wage_amount?: number;
}

interface Props {
    staff: Staff[];
}

export default function Create({ staff = [] }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        staff_id: '',
        base_salary: '',
        adjustment_amount: '',
        adjustment_type: '',
        adjustment_reason: '',
        effective_date: new Date().toISOString().split('T')[0],
        currency: 'USD',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/salary-logs');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/salary-logs">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Create Salary Log
                    </h2>
                </div>
            }
        >
            <Head title="Create Salary Log" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>New Salary Log</CardTitle>
                        <CardDescription>Record employee salary information</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <Label htmlFor="staff_id">Employee *</Label>
                                <Select
                                    value={data.staff_id}
                                    onValueChange={(value) => {
                                        setData('staff_id', value);
                                        const selectedStaff = staff.find(s => s.id.toString() === value);
                                        if (selectedStaff?.wage_amount) {
                                            setData('base_salary', selectedStaff.wage_amount.toString());
                                        }
                                    }}
                                >
                                    <SelectTrigger id="staff_id">
                                        <SelectValue placeholder="Select employee" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {staff.map((s) => (
                                            <SelectItem key={s.id} value={s.id.toString()}>
                                                {s.first_name} {s.last_name} ({s.employee_id})
                                                {s.wage_amount ? ` - Current: $${s.wage_amount}` : ''}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.staff_id && (
                                    <p className="text-sm text-red-600 mt-1">{errors.staff_id}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="base_salary">Base Salary *</Label>
                                    <Input
                                        id="base_salary"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.base_salary}
                                        onChange={(e) => setData('base_salary', e.target.value)}
                                        placeholder="0.00"
                                    />
                                    {errors.base_salary && (
                                        <p className="text-sm text-red-600 mt-1">{errors.base_salary}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="adjustment_amount">Adjustment Amount</Label>
                                    <Input
                                        id="adjustment_amount"
                                        type="number"
                                        step="0.01"
                                        value={data.adjustment_amount}
                                        onChange={(e) => setData('adjustment_amount', e.target.value)}
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                            </div>

                            <div>
                                <Label htmlFor="adjustment_reason">Adjustment Reason</Label>
                                <Textarea
                                    id="adjustment_reason"
                                    value={data.adjustment_reason}
                                    onChange={(e) => setData('adjustment_reason', e.target.value)}
                                    rows={2}
                                    placeholder="Reason for salary adjustment..."
                                />
                            </div>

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
                                <Link href="/salary-logs">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Creating...' : 'Create Salary Log'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

