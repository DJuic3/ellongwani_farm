import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { ArrowLeft, Eye, PencilLine } from 'lucide-react';
import { useState } from 'react';
import { PaginatedData } from '@/types';

interface MortalityRecord {
    id: number;
    record_date: string;
    opening_stock: number | null;
    mortality: number | null;
    closing_balance: number | null;
    remarks: string | null;
    signed_by: string | null;
    recordedBy?: { name: string } | null;
}

interface Props {
    noFarm?: boolean;
    records: PaginatedData<MortalityRecord>;
    filters: {
        month: number | null;
        year: number | null;
    };
    summary?: {
        entries: number;
        total_mortality: number;
        latest_opening_stock: number;
        latest_closing_balance: number;
    };
}

export default function MortalityLog({ noFarm, records, filters, summary }: Props) {
    const [localMonth, setLocalMonth] = useState(filters.month ? String(filters.month) : '');
    const [localYear, setLocalYear] = useState(filters.year ? String(filters.year) : '');
    const currentYear = new Date().getFullYear();
    const yearOptions = Array.from({ length: 8 }, (_, index) => String(currentYear - index));
    if (filters.year && !yearOptions.includes(String(filters.year))) {
        yearOptions.push(String(filters.year));
    }

    const monthOptions = [
        { value: '1', label: 'January' },
        { value: '2', label: 'February' },
        { value: '3', label: 'March' },
        { value: '4', label: 'April' },
        { value: '5', label: 'May' },
        { value: '6', label: 'June' },
        { value: '7', label: 'July' },
        { value: '8', label: 'August' },
        { value: '9', label: 'September' },
        { value: '10', label: 'October' },
        { value: '11', label: 'November' },
        { value: '12', label: 'December' },
    ];

    const applyFilters = (monthValue: string, yearValue: string) => {
        const payload: { month?: string; year?: string } = {};
        if (monthValue.trim() !== '') payload.month = monthValue.trim();
        if (yearValue.trim() !== '') payload.year = yearValue.trim();
        router.get(route('production-records.mortality-log'), payload, { preserveScroll: true, preserveState: true });
    };

    const clearFilters = () => {
        setLocalMonth('');
        setLocalYear('');
        router.get(route('production-records.mortality-log'), {}, { preserveScroll: true, preserveState: true });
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
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">Mortality Log</h2>
                </div>
            }
        >
            <Head title="Mortality Log" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">Please select a farm to view mortality records.</p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <CardTitle>Month Filter</CardTitle>
                            <CardDescription>Filter mortality register by month and year.</CardDescription>
                            <div className="flex gap-2">
                                <Button variant="outline" onClick={clearFilters}>Clear</Button>
                            </div>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="month">Month</Label>
                                <Select
                                    value={localMonth || 'all'}
                                    onValueChange={(value) => {
                                        const nextMonth = value === 'all' ? '' : value;
                                        setLocalMonth(nextMonth);
                                        applyFilters(nextMonth, localYear);
                                    }}
                                >
                                    <SelectTrigger id="month">
                                        <SelectValue placeholder="All months" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All months</SelectItem>
                                        {monthOptions.map((month) => (
                                            <SelectItem key={month.value} value={month.value}>
                                                {month.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="year">Year</Label>
                                <Select
                                    value={localYear || 'all'}
                                    onValueChange={(value) => {
                                        const nextYear = value === 'all' ? '' : value;
                                        setLocalYear(nextYear);
                                        applyFilters(localMonth, nextYear);
                                    }}
                                >
                                    <SelectTrigger id="year">
                                        <SelectValue placeholder="All years" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All years</SelectItem>
                                        {yearOptions
                                            .sort((a, b) => Number(b) - Number(a))
                                            .map((year) => (
                                                <SelectItem key={year} value={year}>
                                                    {year}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-end gap-2">
                                <Link href={route('production-records.import')} className="w-full md:w-auto">
                                    <Button variant="outline" className="w-full md:w-auto">Import Mortality Excel</Button>
                                </Link>
                                <Link href="/production-records/create" className="w-full md:w-auto">
                                    <Button className="w-full md:w-auto">Add Entry</Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {summary && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Mortality Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                                <div className="rounded-md border p-3"><span className="text-muted-foreground">Entries:</span> {summary.entries}</div>
                                <div className="rounded-md border p-3"><span className="text-muted-foreground">Total Mortality:</span> {summary.total_mortality}</div>
                                <div className="rounded-md border p-3"><span className="text-muted-foreground">Latest Opening:</span> {summary.latest_opening_stock}</div>
                                <div className="rounded-md border p-3"><span className="text-muted-foreground">Latest Closing:</span> {summary.latest_closing_balance}</div>
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle>Mortality Register</CardTitle>
                            <CardDescription>Date, opening stock, mortality, closing balance and remarks.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Opening Stock</TableHead>
                                        <TableHead>Mortality</TableHead>
                                        <TableHead>Closing Balance</TableHead>
                                        <TableHead>Remarks</TableHead>
                                        <TableHead>Signature</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {records.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                                                No mortality entries found for this period.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        records.data.map((record) => (
                                            <TableRow key={record.id}>
                                                <TableCell>{formatRegisterDate(record.record_date)}</TableCell>
                                                <TableCell>{record.opening_stock ?? '-'}</TableCell>
                                                <TableCell>{record.mortality ?? '-'}</TableCell>
                                                <TableCell>{record.closing_balance ?? '-'}</TableCell>
                                                <TableCell>{record.remarks || '-'}</TableCell>
                                                <TableCell>{record.signed_by || record.recordedBy?.name || '-'}</TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/production-records/${record.id}`}>
                                                            <Button variant="outline" size="sm">
                                                                <Eye className="mr-1 h-4 w-4" />
                                                                Show
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/production-records/${record.id}/edit`}>
                                                            <Button size="sm">
                                                                <PencilLine className="mr-1 h-4 w-4" />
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

                            {records.links && records.links.length > 3 && (
                                <div className="mt-4 flex items-center justify-between">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {records.from} to {records.to} of {records.total} records
                                    </div>
                                    <div className="flex gap-2">
                                        {records.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`rounded px-3 py-2 ${
                                                    link.active
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'border bg-background hover:bg-accent'
                                                } ${!link.url && 'cursor-not-allowed opacity-50'}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}
        </AuthenticatedLayout>
    );
}

