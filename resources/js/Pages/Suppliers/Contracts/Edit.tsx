import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Supplier {
    id: number;
    name: string;
}

interface Contract {
    id: number;
    supplier_id: number;
    title: string;
    description?: string;
    start_date: string;
    end_date?: string;
    status: string;
    contract_type: string;
    total_value?: number;
    currency: string;
    terms_conditions?: string;
    payment_terms?: string;
    renewal_period_months?: number;
    renewal_date?: string;
    notes?: string;
}

interface Props {
    contract: Contract;
    suppliers?: Supplier[];
}

export default function Edit({ contract, suppliers = [] }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        supplier_id: String(contract.supplier_id),
        title: contract.title,
        description: contract.description || '',
        start_date: contract.start_date,
        end_date: contract.end_date || '',
        status: contract.status,
        contract_type: contract.contract_type,
        total_value: contract.total_value ? String(contract.total_value) : '',
        currency: contract.currency,
        terms_conditions: contract.terms_conditions || '',
        payment_terms: contract.payment_terms || '',
        renewal_period_months: contract.renewal_period_months ? String(contract.renewal_period_months) : '',
        renewal_date: contract.renewal_date || '',
        notes: contract.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/contracts/${contract.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/contracts/${contract.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Contract
                    </h2>
                </div>
            }
        >
            <Head title="Edit Contract" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Contract Information</CardTitle>
                    <CardDescription>
                        Update the details for this contract
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="supplier_id">Supplier *</Label>
                                <Select
                                    value={data.supplier_id}
                                    onValueChange={(value) => setData('supplier_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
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
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="end_date">End Date</Label>
                                <Input
                                    id="end_date"
                                    type="date"
                                    value={data.end_date}
                                    onChange={(e) => setData('end_date', e.target.value)}
                                />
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
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="terms_conditions">Terms & Conditions</Label>
                                <textarea
                                    id="terms_conditions"
                                    value={data.terms_conditions}
                                    onChange={(e) => setData('terms_conditions', e.target.value)}
                                    className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="payment_terms">Payment Terms</Label>
                                <textarea
                                    id="payment_terms"
                                    value={data.payment_terms}
                                    onChange={(e) => setData('payment_terms', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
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
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href={`/contracts/${contract.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Contract'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

