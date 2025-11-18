import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, Eye, Edit, Trash2, Scale, TrendingUp, TrendingDown, Calendar, Activity, Filter, Search } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface WeightRecord {
    id: number;
    weighing_date: string;
    weight: number;
    unit: string;
    weighing_purpose: string;
    animal: { animal_id: string; name: string };
}

interface Stats {
    total_records: number;
    avg_weight: number;
    max_weight: number;
    min_weight: number;
    recent_records: number;
}

interface PurposeOption {
    value: string;
    label: string;
}

interface Props {
    weightRecords: PaginatedData<WeightRecord>;
    stats?: Stats;
    noFarm?: boolean;
    filters?: {
        search?: string;
        weighing_purpose?: string;
        from_date?: string;
        to_date?: string;
    };
    purposeOptions?: PurposeOption[];
}

export default function Index({ weightRecords, stats, noFarm, filters = {}, purposeOptions = [] }: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        weighing_purpose: filters.weighing_purpose || '',
        from_date: filters.from_date || '',
        to_date: filters.to_date || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this weight record?')) {
            router.delete(`/weight-records/${id}`);
        }
    };

    const handleInputChange = (field: keyof typeof localFilters, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        router.get('/weight-records', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = {
            search: '',
            weighing_purpose: '',
            from_date: '',
            to_date: '',
        };
        setLocalFilters(cleared);
        router.get('/weight-records', cleared, {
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
                            Weight Records
                        </h2>
                    </div>
                    <Link href="/weight-records/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Weight Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Weight Records" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view weight records.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-indigo-100">Total Records</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Scale className="h-6 w-6" />
                                        {stats.total_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Average Weight</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Activity className="h-6 w-6" />
                                        {stats.avg_weight ? Number(stats.avg_weight).toFixed(1) : '0.0'}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Max Weight</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <TrendingUp className="h-6 w-6" />
                                        {stats.max_weight ? Number(stats.max_weight).toFixed(1) : '0.0'}
                                    </CardTitle>
                                </CardHeader>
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
                                <CardDescription>Search and filter weight records</CardDescription>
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
                                <Label>Weighing Purpose</Label>
                                <Select
                                    value={localFilters.weighing_purpose || 'all'}
                                    onValueChange={(value) => handleInputChange('weighing_purpose', value === 'all' ? '' : value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Purposes" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Purposes</SelectItem>
                                        {purposeOptions.map((option) => (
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
                        <CardTitle>Weight Records</CardTitle>
                        <CardDescription>
                            Track animal weight and growth monitoring
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Animal</TableHead>
                                    <TableHead>Weight</TableHead>
                                    <TableHead>Purpose</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {weightRecords.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                            No weight records found. Create your first weight record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    weightRecords.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.weighing_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.animal?.name || record.animal?.animal_id}</TableCell>
                                            <TableCell>
                                                {record.weight} {record.unit}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">
                                                    {record.weighing_purpose.replace('_', ' ')}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/weight-records/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/weight-records/${record.id}/edit`}>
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

                        {weightRecords.links && weightRecords.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {weightRecords.from} to {weightRecords.to} of {weightRecords.total} records
                                </div>
                                <div className="flex gap-2">
                                    {weightRecords.links.map((link, index) => (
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

