import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, CalendarDays, BadgeDollarSign, NotebookText, CheckCircle2, Filter, Search } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface JournalEntry {
    id: number;
    entry_date: string;
    reference_number?: string | null;
    sale_id?: number;
    description: string;
    status: 'draft' | 'posted';
    lines_count: number;
    total_debits_usd: number;
    total_credits_usd: number;
}

interface Props {
    entries: PaginatedData<JournalEntry>;
    noFarm?: boolean;
    filters?: {
        search?: string;
        status?: string;
        from_date?: string;
        to_date?: string;
    };
    statusOptions?: Array<{
        value: string;
        label: string;
    }>;
}

export default function Index({ entries, noFarm, filters = {}, statusOptions = [] }: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        status: filters.status || '',
        from_date: filters.from_date || '',
        to_date: filters.to_date || '',
    });

    const formatUsd = (amount: number) =>
        new Intl.NumberFormat(undefined, {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Number(amount || 0));

    const handleInputChange = (field: keyof typeof localFilters, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        router.get('/journal-entries', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = {
            search: '',
            status: '',
            from_date: '',
            to_date: '',
        };
        setLocalFilters(cleared);
        router.get('/journal-entries', {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const postedEntries = entries.data.filter((entry) => entry.status === 'posted').length;
    const draftEntries = entries.data.filter((entry) => entry.status === 'draft').length;
    const pageDebitsUsd = entries.data.reduce((sum, entry) => sum + Number(entry.total_debits_usd || 0), 0);
    const pageCreditsUsd = entries.data.reduce((sum, entry) => sum + Number(entry.total_credits_usd || 0), 0);
    const postedPercent = entries.data.length > 0 ? Math.round((postedEntries / entries.data.length) * 100) : 0;
    const imbalance = pageDebitsUsd - pageCreditsUsd;

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">Journal Entries</h2>
                    </div>
                    <Link href="/journal-entries/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            New Journal Entry
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Journal Entries" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                            Please select a farm to view journal entries.
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card className="border-0 bg-linear-to-br from-slate-50 to-slate-100">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-xs uppercase tracking-wide">All Entries</CardDescription>
                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                    <NotebookText className="h-4 w-4" />
                                    Total Entries
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">{entries.total || 0}</CardContent>
                        </Card>
                        <Card className="border-0 bg-linear-to-br from-emerald-50 to-emerald-100/60">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-xs uppercase tracking-wide">Current Page</CardDescription>
                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4" />
                                    Posted Entries
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-1">
                                <p className="text-2xl font-semibold">{postedEntries}</p>
                                <p className="text-xs text-muted-foreground">{postedPercent}% posted</p>
                            </CardContent>
                        </Card>
                        <Card className="border-0 bg-linear-to-br from-violet-50 to-violet-100/70">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-xs uppercase tracking-wide">Current Page</CardDescription>
                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                    <CalendarDays className="h-4 w-4" />
                                    Draft Entries
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">{draftEntries}</CardContent>
                        </Card>
                        <Card className="border-0 bg-linear-to-br from-blue-50 to-blue-100/70">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-xs uppercase tracking-wide">Current Page</CardDescription>
                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                    <BadgeDollarSign className="h-4 w-4" />
                                    Debit/Credit (USD)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm space-y-1">
                                <p>Dr: {formatUsd(pageDebitsUsd)}</p>
                                <p>Cr: {formatUsd(pageCreditsUsd)}</p>
                                <p className={Math.abs(imbalance) <= 0.01 ? 'text-green-600' : 'text-red-600'}>
                                    Diff: {formatUsd(imbalance)}
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Filter className="h-5 w-5" />
                                Filters
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
                                <div className="space-y-2 lg:col-span-2">
                                    <Label htmlFor="search">Search</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="search"
                                            placeholder="Description or reference..."
                                            value={localFilters.search}
                                            onChange={(e) => handleInputChange('search', e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={localFilters.status || 'all'}
                                        onValueChange={(value) => handleInputChange('status', value === 'all' ? '' : value)}
                                    >
                                        <SelectTrigger id="status">
                                            <SelectValue placeholder="All statuses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All statuses</SelectItem>
                                            {statusOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="from_date">From Date</Label>
                                    <Input
                                        id="from_date"
                                        type="date"
                                        value={localFilters.from_date}
                                        onChange={(e) => handleInputChange('from_date', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="to_date">To Date</Label>
                                    <Input
                                        id="to_date"
                                        type="date"
                                        value={localFilters.to_date}
                                        onChange={(e) => handleInputChange('to_date', e.target.value)}
                                    />
                                </div>

                                <div className="flex items-end gap-2">
                                    <Button onClick={applyFilters} className="flex-1">Apply</Button>
                                    <Button onClick={resetFilters} variant="outline">Reset</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Posted and Draft Entries</CardTitle>
                            <CardDescription>
                                Review journals, open entries, and jump directly to linked sales references.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Reference</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Lines</TableHead>
                                        <TableHead>Debits (USD)</TableHead>
                                        <TableHead>Credits (USD)</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {entries.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No journal entries found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        entries.data.map((entry) => (
                                            <TableRow key={entry.id} className="hover:bg-muted/40 transition-colors">
                                                <TableCell>
                                                    <Link href={`/journal-entries/${entry.id}`} className="hover:underline">
                                                        {new Date(entry.entry_date).toLocaleDateString()}
                                                    </Link>
                                                </TableCell>
                                                <TableCell>
                                                    {entry.sale_id && entry.reference_number ? (
                                                        <Link href={`/sales/${entry.sale_id}`} className="text-primary hover:underline font-medium">
                                                            {entry.reference_number}
                                                        </Link>
                                                    ) : (
                                                        entry.reference_number || '-'
                                                    )}
                                                </TableCell>
                                                <TableCell>{entry.description}</TableCell>
                                                <TableCell>{entry.lines_count}</TableCell>
                                                <TableCell>{formatUsd(entry.total_debits_usd || 0)}</TableCell>
                                                <TableCell>{formatUsd(entry.total_credits_usd || 0)}</TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        entry.status === 'posted'
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-amber-100 text-amber-800'
                                                    }`}>
                                                        {entry.status}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>

                            {entries.links && entries.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {entries.from} to {entries.to} of {entries.total} entries
                                    </div>
                                    <div className="flex gap-2">
                                        {entries.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-3 py-2 rounded text-sm ${
                                                    link.active
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'bg-background border hover:bg-accent'
                                                } ${!link.url && 'opacity-50 cursor-not-allowed'}`}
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
