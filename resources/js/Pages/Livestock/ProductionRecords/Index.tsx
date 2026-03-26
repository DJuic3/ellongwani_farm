import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, Eye, Edit, Trash2, Milk, Package, TrendingUp, Calendar, Filter, Search, NotebookText } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface ProductionRecord {
    id: number;
    record_date: string;
    production_type: string;
    quantity: number;
    unit: string;
    total_eggs_collected?: number | null;
    breakages?: number | null;
    production?: number | null;
    laying_percentage?: number | null;
    signed_by?: string | null;
    quality_grade: string;
    animal: { animal_id: string; name: string };
}

interface Stats {
    total_records: number;
    total_production: number;
    by_type: Record<string, number>;
    recent_records: number;
}

interface ProductionTypeOption {
    value: string;
    label: string;
}

interface Props {
    productionRecords: PaginatedData<ProductionRecord>;
    stats?: Stats;
    noFarm?: boolean;
    filters?: {
        search?: string;
        production_type?: string;
        from_date?: string;
        to_date?: string;
    };
    productionTypeOptions?: ProductionTypeOption[];
}

export default function Index({ productionRecords, stats, noFarm, filters = {}, productionTypeOptions = [] }: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        production_type: filters.production_type || '',
        from_date: filters.from_date || '',
        to_date: filters.to_date || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this production record?')) {
            router.delete(`/production-records/${id}`);
        }
    };

    const handleInputChange = (field: keyof typeof localFilters, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        router.get('/production-records', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = {
            search: '',
            production_type: '',
            from_date: '',
            to_date: '',
        };
        setLocalFilters(cleared);
        router.get('/production-records', cleared, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Livestock</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Production Records
                        </h2>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link href={route('production-records.egg-log')}>
                            <Button variant="outline">
                                <NotebookText className="h-4 w-4 mr-2" />
                                Daily Egg Log
                            </Button>
                        </Link>
                        <Link href="/production-records/create">
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Production Record
                            </Button>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Production Records" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view production records.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-cyan-500 via-blue-500 to-indigo-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-cyan-100">Total Records</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Milk className="h-6 w-6" />
                                        {stats.total_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Total Production</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Package className="h-6 w-6" />
                                        {(stats.total_production || 0).toLocaleString()}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-purple-100">Production Types</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <TrendingUp className="h-6 w-6" />
                                        {Object.keys(stats.by_type || {}).length}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-purple-100">
                                    {Object.entries(stats.by_type || {}).slice(0, 3).map(([type, total]) => (
                                        <div key={type} className="capitalize">{type}: {total}</div>
                                    ))}
                                </CardContent>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-amber-100">Recent (30 days)</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Calendar className="h-6 w-6" />
                                        {stats.recent_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    {/* Filters */}
                    <Card>
                        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                    <Filter className="h-4 w-4 text-blue-500" />
                                    Filters
                                </CardTitle>
                                <CardDescription>Search and filter production records</CardDescription>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={resetFilters}>
                                    Reset
                                </Button>
                                <Button size="sm" onClick={applyFilters}>
                                    Apply
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="filter-search">Search Animal</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <Input
                                        id="filter-search"
                                        placeholder="Search by animal name or ID"
                                        value={localFilters.search}
                                        onChange={(e) => handleInputChange('search', e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Production Type</Label>
                                <Select
                                    value={localFilters.production_type || 'all'}
                                    onValueChange={(value) => handleInputChange('production_type', value === 'all' ? '' : value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        {productionTypeOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="filter-from-date">From Date</Label>
                                <Input
                                    id="filter-from-date"
                                    type="date"
                                    value={localFilters.from_date}
                                    onChange={(e) => handleInputChange('from_date', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="filter-to-date">To Date</Label>
                                <Input
                                    id="filter-to-date"
                                    type="date"
                                    value={localFilters.to_date}
                                    onChange={(e) => handleInputChange('to_date', e.target.value)}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Production Records</CardTitle>
                        <CardDescription>
                            Track milk, egg, meat, and other production
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Animal</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead>Total Eggs</TableHead>
                                    <TableHead>Breakages</TableHead>
                                    <TableHead>Production</TableHead>
                                    <TableHead>Laying %</TableHead>
                                    <TableHead>Signature</TableHead>
                                    <TableHead>Quality</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {productionRecords.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                                            No production records found. Create your first production record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    productionRecords.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.record_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.animal?.name || record.animal?.animal_id}</TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">{record.production_type}</span>
                                            </TableCell>
                                            <TableCell>
                                                {record.quantity} {record.unit}
                                            </TableCell>
                                            <TableCell>{record.production_type === 'eggs' ? (record.total_eggs_collected ?? '-') : '-'}</TableCell>
                                            <TableCell>{record.production_type === 'eggs' ? (record.breakages ?? '-') : '-'}</TableCell>
                                            <TableCell>{record.production_type === 'eggs' ? (record.production ?? '-') : '-'}</TableCell>
                                            <TableCell>{record.laying_percentage != null ? `${record.laying_percentage}%` : '-'}</TableCell>
                                            <TableCell>{record.production_type === 'eggs' ? (record.signed_by || '-') : '-'}</TableCell>
                                            <TableCell>
                                                {record.quality_grade && (
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        record.quality_grade === 'excellent' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : record.quality_grade === 'good'
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {record.quality_grade}
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/production-records/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/production-records/${record.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => handleDelete(record.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-red-600" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>

                        {productionRecords.links && productionRecords.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {productionRecords.from} to {productionRecords.to} of {productionRecords.total} records
                                </div>
                                <div className="flex gap-2">
                                    {productionRecords.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-3 py-2 rounded ${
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

