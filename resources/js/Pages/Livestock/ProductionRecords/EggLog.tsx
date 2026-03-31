import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { ArrowLeft, Eye, PencilLine } from 'lucide-react';

interface EggRecord {
    id: number;
    record_date: string;
    production: number | null;
    breakages: number | null;
    total_eggs_collected: number | null;
    laying_percentage: number | null;
    opening_stock: number | null;
    mortality: number | null;
    closing_balance: number | null;
    remarks: string | null;
    signed_by: string | null;
    recordedBy?: { name: string } | null;
}

interface Props {
    noFarm?: boolean;
    records: EggRecord[];
    filters: {
        month: number;
        year: number;
    };
    summary?: {
        days: number;
        total_production: number;
        total_breakages: number;
        total_collected: number;
        total_mortality: number;
        latest_closing_balance: number;
        average_laying_percentage: number;
    };
}

export default function EggLog({ noFarm, records, filters, summary }: Props) {
    const applyFilters = (month: string, year: string) => {
        router.get(route('production-records.egg-log'), { month, year }, { preserveScroll: true, preserveState: true });
    };

    const formatRegisterDate = (value: string) =>
        new Date(value).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit',
        });

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-3">
                    <Link href="/production-records">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">Daily Egg Log</h2>
                </div>
            }
        >
            <Head title="Daily Egg Log" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">Please select a farm to view egg records.</p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Month Filter</CardTitle>
                            <CardDescription>View one month at a time, like the physical register.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="month">Month</Label>
                                <Input
                                    id="month"
                                    type="number"
                                    min="1"
                                    max="12"
                                    defaultValue={filters.month}
                                    onBlur={(e) => applyFilters(e.target.value, String(filters.year))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="year">Year</Label>
                                <Input
                                    id="year"
                                    type="number"
                                    min="2020"
                                    max="2100"
                                    defaultValue={filters.year}
                                    onBlur={(e) => applyFilters(String(filters.month), e.target.value)}
                                />
                            </div>
                            <div className="flex items-end gap-2">
                                <Link href={route('production-records.import')} className="w-full md:w-auto">
                                    <Button variant="outline" className="w-full md:w-auto">Import CSV</Button>
                                </Link>
                                <Link href="/production-records/create" className="w-full md:w-auto">
                                    <Button className="w-full md:w-auto">Add Egg Entry</Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {summary && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Monthly Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 md:grid-cols-6 gap-4 text-sm">
                                <div className="rounded-md border p-3"><span className="text-muted-foreground">Days:</span> {summary.days}</div>
                                <div className="rounded-md border p-3"><span className="text-muted-foreground">Production:</span> {summary.total_production}</div>
                                <div className="rounded-md border p-3"><span className="text-muted-foreground">Breakages:</span> {summary.total_breakages}</div>
                                <div className="rounded-md border p-3"><span className="text-muted-foreground">Total Eggs:</span> {summary.total_collected}</div>
                                <div className="rounded-md border p-3"><span className="text-muted-foreground">Mortality:</span> {summary.total_mortality}</div>
                                <div className="rounded-md border p-3"><span className="text-muted-foreground">Closing Stock:</span> {summary.latest_closing_balance}</div>
                                <div className="rounded-md border p-3"><span className="text-muted-foreground">Avg Laying %:</span> {summary.average_laying_percentage}%</div>
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle>Egg Register</CardTitle>
                            <CardDescription>Date, stock, mortality, production, totals, laying %, remarks.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Opening Stock</TableHead>
                                        <TableHead>Mortality</TableHead>
                                        <TableHead>Closing Balance</TableHead>
                                        <TableHead>Production</TableHead>
                                        <TableHead>Breakages</TableHead>
                                        <TableHead>Total Eggs Collected</TableHead>
                                        <TableHead>Laying %</TableHead>
                                        <TableHead>Remarks</TableHead>
                                        <TableHead>Signature</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {records.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                                                No egg entries found for this month.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        records.map((record) => (
                                            <TableRow key={record.id}>
                                                <TableCell>{formatRegisterDate(record.record_date)}</TableCell>
                                                <TableCell>{record.opening_stock ?? '-'}</TableCell>
                                                <TableCell>{record.mortality ?? '-'}</TableCell>
                                                <TableCell>{record.closing_balance ?? '-'}</TableCell>
                                                <TableCell>{record.production ?? '-'}</TableCell>
                                                <TableCell>{record.breakages ?? '-'}</TableCell>
                                                <TableCell>{record.total_eggs_collected ?? '-'}</TableCell>
                                                <TableCell>{record.laying_percentage != null ? `${record.laying_percentage}%` : '-'}</TableCell>
                                                <TableCell>{record.remarks || '-'}</TableCell>
                                                <TableCell>{record.signed_by || record.recordedBy?.name || '-'}</TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/production-records/${record.id}`}>
                                                            <Button variant="outline" size="sm">
                                                                <Eye className="h-4 w-4 mr-1" />
                                                                Show
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/production-records/${record.id}/edit`}>
                                                            <Button size="sm">
                                                                <PencilLine className="h-4 w-4 mr-1" />
                                                                Edit
                                                            </Button>
                                                        </Link>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
