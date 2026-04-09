import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft, Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';

export default function Import() {
    const page = usePage<any>();
    const importSummary = page.props.flash?.import_summary as
        | {
              totals: {
                  payments_created: number;
                  rows_processed: number;
                  rows_skipped: number;
                  total_amount: number;
                  inventory_amount: number;
                  direct_expense_amount: number;
                  inventory_lines: number;
                  direct_expense_lines: number;
              };
              by_day: Array<{
                  date: string;
                  total: number;
                  inventory_amount: number;
                  direct_expense_amount: number;
                  line_count: number;
                  inventory_lines: number;
                  direct_expense_lines: number;
              }>;
          }
        | undefined;

    const { data, setData, post, processing, errors } = useForm({
        file: null as File | null,
        payment_method: 'other',
        currency: 'USD',
        status: 'completed',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!data.file) {
            return;
        }

        post('/payments/import', {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('file', file);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/payments">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Import Payments from Excel
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Import Payments" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto space-y-6">
                    {importSummary && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Last Import Summary</CardTitle>
                                <CardDescription>Quick reconciliation of imported costs and posting buckets.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                                    <div className="rounded border p-3"><span className="text-muted-foreground">Payments:</span> {importSummary.totals.payments_created}</div>
                                    <div className="rounded border p-3"><span className="text-muted-foreground">Rows:</span> {importSummary.totals.rows_processed}</div>
                                    <div className="rounded border p-3"><span className="text-muted-foreground">Skipped:</span> {importSummary.totals.rows_skipped}</div>
                                    <div className="rounded border p-3"><span className="text-muted-foreground">Total:</span> {importSummary.totals.total_amount}</div>
                                    <div className="rounded border p-3"><span className="text-muted-foreground">Inventory Posted:</span> {importSummary.totals.inventory_amount}</div>
                                    <div className="rounded border p-3"><span className="text-muted-foreground">Direct Expense Posted:</span> {importSummary.totals.direct_expense_amount}</div>
                                    <div className="rounded border p-3"><span className="text-muted-foreground">Inventory Lines:</span> {importSummary.totals.inventory_lines}</div>
                                    <div className="rounded border p-3"><span className="text-muted-foreground">Direct Expense Lines:</span> {importSummary.totals.direct_expense_lines}</div>
                                </div>
                                <div className="rounded border">
                                    <div className="grid grid-cols-6 gap-2 border-b bg-muted px-3 py-2 text-xs font-semibold">
                                        <div>Date</div>
                                        <div>Total</div>
                                        <div>Inventory</div>
                                        <div>Direct Expense</div>
                                        <div>Lines</div>
                                        <div>Split</div>
                                    </div>
                                    {importSummary.by_day.slice(0, 12).map((day) => (
                                        <div key={day.date} className="grid grid-cols-6 gap-2 px-3 py-2 text-xs">
                                            <div>{day.date}</div>
                                            <div>{day.total}</div>
                                            <div>{day.inventory_amount}</div>
                                            <div>{day.direct_expense_amount}</div>
                                            <div>{day.line_count}</div>
                                            <div>{day.inventory_lines}/{day.direct_expense_lines}</div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Instructions Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileSpreadsheet className="h-5 w-5" />
                                Import Instructions
                            </CardTitle>
                            <CardDescription>
                                Upload an Excel file (.xlsx or .xls) to import payments
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <h4 className="font-semibold text-blue-900 mb-2">Required Columns:</h4>
                                    <ul className="list-disc list-inside space-y-1 text-sm text-blue-800">
                                        <li><strong>DATE</strong> - Payment date (required)</li>
                                        <li><strong>TOTAL COST</strong> - Payment amount (required)</li>
                                    </ul>
                                </div>
                                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                                    <h4 className="font-semibold text-gray-900 mb-2">Optional Columns:</h4>
                                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                                        <li><strong>ITEM</strong> - Item name/description</li>
                                        <li><strong>QUANTITY</strong> - Quantity purchased</li>
                                        <li><strong>UNIT COST</strong> - Cost per unit</li>
                                        <li><strong>Description</strong> - Additional notes</li>
                                        <li><strong>Reference</strong> - Reference number</li>
                                        <li><strong>Transaction ID</strong> - Transaction identifier</li>
                                    </ul>
                                </div>
                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                    <h4 className="font-semibold text-green-900 mb-2">Expected Format:</h4>
                                    <div className="text-sm text-green-800 font-mono">
                                        <div className="grid grid-cols-5 gap-1 font-semibold mb-1 border-b pb-1 text-xs">
                                            <div>DATE</div>
                                            <div>ITEM</div>
                                            <div>QUANTITY</div>
                                            <div>UNIT COST</div>
                                            <div>TOTAL COST</div>
                                        </div>
                                        <div className="grid grid-cols-5 gap-1 text-xs mt-1">
                                            <div>2024-01-15</div>
                                            <div>Diesel</div>
                                            <div>50.00</div>
                                            <div>10.00</div>
                                            <div>500.00</div>
                                        </div>
                                    </div>
                                    <p className="text-xs text-green-700 mt-2">
                                        The system will combine ITEM, QUANTITY, and UNIT COST into the payment description.
                                    </p>
                                </div>
                            </div>
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                                <div className="flex items-start gap-2">
                                    <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                                    <div className="text-sm text-amber-800">
                                        <p className="font-semibold mb-1">Note:</p>
                                        <p>The Excel file should have a header row with column names. The system will automatically detect columns based on common names (Date, Amount, Description, Reference, Transaction ID).</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Import Form */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Upload Excel File</CardTitle>
                            <CardDescription>
                                Select your Excel file and configure import settings
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="file">Excel File *</Label>
                                    <Input
                                        id="file"
                                        type="file"
                                        accept=".xlsx,.xls"
                                        onChange={handleFileChange}
                                        required
                                        className="w-full"
                                    />
                                    {errors.file && (
                                        <p className="text-sm text-red-600">{errors.file}</p>
                                    )}
                                    {data.file && (
                                        <p className="text-sm text-green-600">
                                            Selected: {data.file.name}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="payment_method">Payment Method</Label>
                                        <Select
                                            value={data.payment_method}
                                            onValueChange={(value) => setData('payment_method', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="cash">Cash</SelectItem>
                                                <SelectItem value="check">Check</SelectItem>
                                                <SelectItem value="card">Card</SelectItem>
                                                <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                                                <SelectItem value="mobile_money">Mobile Money</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.payment_method && (
                                            <p className="text-sm text-red-600">{errors.payment_method}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="currency">Currency</Label>
                                        <Select
                                            value={data.currency}
                                            onValueChange={(value) => setData('currency', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="USD">USD</SelectItem>
                                                <SelectItem value="ZWL">ZWL</SelectItem>
                                                <SelectItem value="ZAR">ZAR</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.currency && (
                                            <p className="text-sm text-red-600">{errors.currency}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="status">Status</Label>
                                        <Select
                                            value={data.status}
                                            onValueChange={(value) => setData('status', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="pending">Pending</SelectItem>
                                                <SelectItem value="completed">Completed</SelectItem>
                                                <SelectItem value="failed">Failed</SelectItem>
                                                <SelectItem value="refunded">Refunded</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.status && (
                                            <p className="text-sm text-red-600">{errors.status}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4">
                                    <Link href="/payments">
                                        <Button type="button" variant="outline">
                                            Cancel
                                        </Button>
                                    </Link>
                                    <Button type="submit" disabled={processing || !data.file}>
                                        <Upload className="h-4 w-4 mr-2" />
                                        {processing ? 'Importing...' : 'Import Payments'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

