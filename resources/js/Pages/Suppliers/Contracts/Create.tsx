import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Supplier {
    id: number;
    name: string;
}

interface Props {
    suppliers?: Supplier[];
}

export default function Create({ suppliers = [] }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        supplier_id: '',
        title: '',
        description: '',
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        status: 'draft',
        contract_type: 'supply',
        total_value: '',
        currency: 'USD',
        terms_conditions: '',
        payment_terms: '',
        renewal_period_months: '',
        renewal_date: '',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/contracts');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/contracts">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Suppliers & Procurement</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Create Contract
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Create Contract" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Contract Information</CardTitle>
                    <CardDescription>
                        Enter the details for the new contract
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="supplier_id">Supplier *</Label>
                                <Select
                                    value={data.supplier_id ? String(data.supplier_id) : undefined}
                                    onValueChange={(value) => setData('supplier_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a supplier" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {suppliers.map((supplier) => (
                                            <SelectItem key={supplier.id} value={String(supplier.id)}>
                                                {supplier.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.supplier_id && (
                                    <p className="text-sm text-red-600">{errors.supplier_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="title">Title *</Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    required
                                />
                                {errors.title && (
                                    <p className="text-sm text-red-600">{errors.title}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="start_date">Start Date *</Label>
                                <Input
                                    id="start_date"
                                    type="date"
                                    value={data.start_date}
                                    onChange={(e) => setData('start_date', e.target.value)}
                                    required
                                />
                                {errors.start_date && (
                                    <p className="text-sm text-red-600">{errors.start_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="end_date">End Date</Label>
                                <Input
                                    id="end_date"
                                    type="date"
                                    value={data.end_date}
                                    onChange={(e) => setData('end_date', e.target.value)}
                                />
                                {errors.end_date && (
                                    <p className="text-sm text-red-600">{errors.end_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Status *</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) => setData('status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="expired">Expired</SelectItem>
                                        <SelectItem value="terminated">Terminated</SelectItem>
                                        <SelectItem value="renewed">Renewed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="contract_type">Contract Type *</Label>
                                <Select
                                    value={data.contract_type}
                                    onValueChange={(value) => setData('contract_type', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="supply">Supply</SelectItem>
                                        <SelectItem value="service">Service</SelectItem>
                                        <SelectItem value="maintenance">Maintenance</SelectItem>
                                        <SelectItem value="exclusive">Exclusive</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="total_value">Total Value</Label>
                                <Input
                                    id="total_value"
                                    type="number"
                                    step="0.01"
                                    value={data.total_value}
                                    onChange={(e) => setData('total_value', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="currency">Currency *</Label>
                                <Select
                                    value={data.currency}
                                    onValueChange={(value) => setData('currency', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="USD">USD</SelectItem>
                                        <SelectItem value="ZAR">ZAR</SelectItem>
                                        <SelectItem value="ZIG">ZIG</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="description">Description</Label>
                                <textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="Contract description..."
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="terms_conditions">Terms & Conditions</Label>
                                <textarea
                                    id="terms_conditions"
                                    value={data.terms_conditions}
                                    onChange={(e) => setData('terms_conditions', e.target.value)}
                                    className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="Terms and conditions..."
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="payment_terms">Payment Terms</Label>
                                <textarea
                                    id="payment_terms"
                                    value={data.payment_terms}
                                    onChange={(e) => setData('payment_terms', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="Payment terms..."
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="renewal_period_months">Renewal Period (Months)</Label>
                                <Input
                                    id="renewal_period_months"
                                    type="number"
                                    value={data.renewal_period_months}
                                    onChange={(e) => setData('renewal_period_months', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="renewal_date">Renewal Date</Label>
                                <Input
                                    id="renewal_date"
                                    type="date"
                                    value={data.renewal_date}
                                    onChange={(e) => setData('renewal_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="Additional notes..."
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href="/contracts">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Contract'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

