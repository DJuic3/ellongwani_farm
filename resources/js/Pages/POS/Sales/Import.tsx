import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, AlertCircle, FileSpreadsheet, Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { useEffect } from 'react';
import { toast } from 'sonner';

export default function ImportSales() {
    const presets: Record<string, { default_item_name: string; payment_method: string; price_level: string }> = {
        egg_crate_sales: {
            default_item_name: 'Egg Crates',
            payment_method: 'cash',
            price_level: 'retail',
        },
        generic_sales: {
            default_item_name: '',
            payment_method: 'cash',
            price_level: 'retail',
        },
    };

    const page = usePage<any>();
    const { data, setData, post, processing, errors } = useForm<{
        file: File | null;
        currency: string;
        payment_method: string;
        price_level: string;
        default_item_name: string;
        preset: string;
    }>({
        file: null,
        currency: 'USD',
        payment_method: 'cash',
        price_level: 'retail',
        default_item_name: 'Egg Crates',
        preset: 'egg_crate_sales',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(route('sales.import.process'), {
            forceFormData: true,
            preserveScroll: true,
        });
    }

    useEffect(() => {
        const flashSuccess = page.props.flash?.success;
        const flashError = page.props.flash?.error;

        if (flashSuccess) toast.success(flashSuccess);
        if (flashError) toast.error(flashError);
    }, [page.props.flash?.success, page.props.flash?.error]);

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={route('sales.index')}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">POS</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">Import Sales from Excel</h2>
                    </div>
                </div>
            }
        >
            <Head title="Import Sales" />

            <div className="w-full max-w-none space-y-6 py-4">
                {((errors as any).farm || errors.file) && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                        <p className="font-semibold">Import not completed</p>
                        <ul className="mt-2 list-inside list-disc space-y-1">
                            {(errors as any).farm && <li>{(errors as any).farm}</li>}
                            {errors.file && <li>{errors.file}</li>}
                        </ul>
                    </div>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileSpreadsheet className="h-5 w-5" />
                            Import instructions
                        </CardTitle>
                        <CardDescription>
                            Upload an Excel file (.xlsx or .xls). The system will create sales and decrement inventory for the sold items.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                                <h4 className="mb-2 font-semibold text-blue-900">Required columns</h4>
                                <ul className="list-inside list-disc space-y-1 text-sm text-blue-800">
                                    <li><strong>Date</strong></li>
                                    <li><strong>Quantity</strong> (or <strong>No of Crates</strong>)</li>
                                    <li><strong>Unit Price</strong> or <strong>Total</strong></li>
                                </ul>
                            </div>
                            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                                <h4 className="mb-2 font-semibold text-gray-900">Optional columns</h4>
                                <ul className="list-inside list-disc space-y-1 text-sm text-gray-700">
                                    <li><strong>Customer</strong></li>
                                    <li><strong>Payment Method</strong></li>
                                    <li><strong>Currency</strong></li>
                                    <li><strong>Notes</strong></li>
                                </ul>
                            </div>
                            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                                <h4 className="mb-2 font-semibold text-green-900">Defaults</h4>
                                <ul className="list-inside list-disc space-y-1 text-sm text-green-800">
                                    <li><strong>Customer</strong>: Walk-in</li>
                                    <li><strong>Payment method</strong>: Cash</li>
                                    <li><strong>Currency</strong>: USD</li>
                                </ul>
                            </div>
                        </div>

                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                            <div className="flex items-start gap-2">
                                <AlertCircle className="mt-0.5 h-5 w-5 text-amber-600" />
                                <div className="text-sm text-amber-800">
                                    <p className="mb-1 font-semibold">Important</p>
                                    <p>
                                        The <strong>Item</strong> value must match an existing Inventory item name in the selected farm, otherwise that row will be skipped.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Upload className="h-5 w-5" />
                            Upload Excel file
                        </CardTitle>
                        <CardDescription>Choose your defaults (used only when the Excel columns are missing), then upload.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div className="space-y-2">
                                    <Label>Import preset</Label>
                                    <Select
                                        value={data.preset}
                                        onValueChange={(v) => {
                                            const preset = presets[v];
                                            setData((previous) => ({
                                                ...previous,
                                                preset: v,
                                                default_item_name: preset.default_item_name,
                                                payment_method: preset.payment_method,
                                                price_level: preset.price_level,
                                            }));
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select preset" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="egg_crate_sales">Egg Crate Sales</SelectItem>
                                            <SelectItem value="generic_sales">Generic Sales</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Default currency</Label>
                                    <Input
                                        value={data.currency}
                                        onChange={(e) => setData('currency', e.target.value.toUpperCase())}
                                        placeholder="USD"
                                    />
                                    {errors.currency && <p className="text-sm text-red-600">{errors.currency}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label>Default payment method</Label>
                                    <Select value={data.payment_method} onValueChange={(v) => setData('payment_method', v)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select payment method" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="cash">Cash</SelectItem>
                                            <SelectItem value="card">Card</SelectItem>
                                            <SelectItem value="mobile_money">Mobile money</SelectItem>
                                            <SelectItem value="bank_transfer">Bank transfer</SelectItem>
                                            <SelectItem value="account">Account</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.payment_method && <p className="text-sm text-red-600">{errors.payment_method}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label>Default price level</Label>
                                    <Select value={data.price_level} onValueChange={(v) => setData('price_level', v)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select price level" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="retail">Retail</SelectItem>
                                            <SelectItem value="wholesale">Wholesale</SelectItem>
                                            <SelectItem value="bulk">Bulk</SelectItem>
                                            <SelectItem value="staff">Staff</SelectItem>
                                            <SelectItem value="promotional">Promotional</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.price_level && <p className="text-sm text-red-600">{errors.price_level}</p>}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Default item name (if Item column missing)</Label>
                                <Input
                                    value={data.default_item_name}
                                    onChange={(e) => setData('default_item_name', e.target.value)}
                                    placeholder="Egg Crates"
                                />
                                {errors.default_item_name && <p className="text-sm text-red-600">{errors.default_item_name}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label>Excel file (.xlsx / .xls)</Label>
                                <Input
                                    type="file"
                                    accept=".xlsx,.xls"
                                    onChange={(e) => setData('file', e.target.files?.[0] ?? null)}
                                />
                                {errors.file && <p className="text-sm text-red-600">{errors.file}</p>}
                                {data.file && <p className="text-sm text-green-700">Selected: {data.file.name}</p>}
                            </div>

                            <div className="flex items-center justify-end gap-2">
                                <Button type="submit" disabled={processing || !data.file}>
                                    {processing ? 'Importing…' : 'Import sales'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

