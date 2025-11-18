import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, Eye, Edit, Trash2, Droplets, Package, TrendingUp, Calendar, Filter, Search } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface IrrigationRecord {
    id: number;
    irrigation_date: string;
    location: string;
    irrigation_method: string;
    water_amount: number;
    water_unit: string;
    irrigation_status: string;
    crop: { name: string } | null;
}

interface Stats {
    total_records: number;
    total_water: number;
    recent_records: number;
    by_method: Record<string, number>;
}

interface Crop {
    id: number;
    name: string;
}

interface FilterOption {
    value: string;
    label: string;
}

interface Props {
    irrigationRecords: PaginatedData<IrrigationRecord>;
    stats?: Stats;
    noFarm?: boolean;
    filters?: {
        search?: string;
        crop_id?: string;
        irrigation_method?: string;
        irrigation_status?: string;
        from_date?: string;
        to_date?: string;
    };
    crops?: Crop[];
    irrigationMethodOptions?: FilterOption[];
    irrigationStatusOptions?: FilterOption[];
}

export default function Index({ irrigationRecords, stats, noFarm, filters = {}, crops = [], irrigationMethodOptions = [], irrigationStatusOptions = [] }: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        crop_id: filters.crop_id || '',
        irrigation_method: filters.irrigation_method || '',
        irrigation_status: filters.irrigation_status || '',
        from_date: filters.from_date || '',
        to_date: filters.to_date || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this irrigation record?')) {
            router.delete(`/irrigation/${id}`);
        }
    };

    const handleInputChange = (field: keyof typeof localFilters, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        router.get('/irrigation', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = {
            search: '',
            crop_id: '',
            irrigation_method: '',
            irrigation_status: '',
            from_date: '',
            to_date: '',
        };
        setLocalFilters(cleared);
        router.get('/irrigation', {}, {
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
                        <p className="text-xs uppercase tracking-wide text-gray-500">Horticulture</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Irrigation Records
                        </h2>
                    </div>
                    <Link href="/irrigation/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Irrigation Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Irrigation Records" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view irrigation records.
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
                                        <Droplets className="h-6 w-6" />
                                        {stats.total_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Total Water</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Package className="h-6 w-6" />
                                        {(stats.total_water || 0).toLocaleString()}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-purple-100">Methods</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <TrendingUp className="h-6 w-6" />
                                        {Object.keys(stats.by_method || {}).length}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-purple-100">
                                    {Object.entries(stats.by_method || {}).slice(0, 3).map(([method, count]) => (
                                        <div key={method} className="capitalize">{method}: {count}</div>
                                    ))}
                                </CardContent>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Recent (30 days)</CardDescription>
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
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Filter className="h-5 w-5" />
                                Filters
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-8">
                                <div className="space-y-2">
                                    <Label htmlFor="search">Search</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="search"
                                            placeholder="Crop name, location..."
                                            value={localFilters.search}
                                            onChange={(e) => handleInputChange('search', e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="crop_id">Crop</Label>
                                    <Select
                                        value={localFilters.crop_id}
                                        onValueChange={(value) => handleInputChange('crop_id', value)}
                                    >
                                        <SelectTrigger id="crop_id">
                                            <SelectValue placeholder="All crops" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All crops</SelectItem>
                                            {crops.map((crop) => (
                                                <SelectItem key={crop.id} value={String(crop.id)}>
                                                    {crop.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="irrigation_method">Method</Label>
                                    <Select
                                        value={localFilters.irrigation_method}
                                        onValueChange={(value) => handleInputChange('irrigation_method', value)}
                                    >
                                        <SelectTrigger id="irrigation_method">
                                            <SelectValue placeholder="All methods" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All methods</SelectItem>
                                            {irrigationMethodOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="irrigation_status">Status</Label>
                                    <Select
                                        value={localFilters.irrigation_status}
                                        onValueChange={(value) => handleInputChange('irrigation_status', value)}
                                    >
                                        <SelectTrigger id="irrigation_status">
                                            <SelectValue placeholder="All statuses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All statuses</SelectItem>
                                            {irrigationStatusOptions.map((option) => (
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
                                    <Button onClick={applyFilters} className="flex-1">
                                        Apply
                                    </Button>
                                    <Button onClick={resetFilters} variant="outline">
                                        Reset
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Irrigation Records</CardTitle>
                            <CardDescription>
                                Track irrigation scheduling and water usage
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Crop</TableHead>
                                        <TableHead>Method</TableHead>
                                        <TableHead>Water Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {irrigationRecords.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No irrigation records found. Create your first record to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        irrigationRecords.data.map((record) => (
                                            <TableRow key={record.id}>
                                                <TableCell>{new Date(record.irrigation_date).toLocaleDateString()}</TableCell>
                                                <TableCell>{record.location}</TableCell>
                                                <TableCell>{record.crop?.name || '-'}</TableCell>
                                                <TableCell>
                                                    <span className="text-sm capitalize">
                                                        {record.irrigation_method.replace('_', ' ')}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    {record.water_amount} {record.water_unit}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        record.irrigation_status === 'completed' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : record.irrigation_status === 'scheduled'
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {record.irrigation_status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/irrigation/${record.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/irrigation/${record.id}/edit`}>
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

                            {irrigationRecords.links && irrigationRecords.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {irrigationRecords.from} to {irrigationRecords.to} of {irrigationRecords.total} records
                                    </div>
                                    <div className="flex gap-2">
                                        {irrigationRecords.links.map((link, index) => (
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
