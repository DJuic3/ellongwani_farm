import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, Eye, Edit, Trash2, Baby, CheckCircle, Clock, Calendar, Filter, Search } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface BreedingRecord {
    id: number;
    breeding_date: string;
    breeding_method: string;
    pregnancy_status: string;
    female_animal: { animal_id: string; name: string };
    male_animal: { animal_id: string; name: string } | null;
    offspring_count: number;
}

interface Stats {
    total_records: number;
    pregnant: number;
    not_pregnant: number;
    recent_records: number;
}

interface FilterOption {
    value: string;
    label: string;
}

interface Props {
    breedingRecords: PaginatedData<BreedingRecord>;
    stats?: Stats;
    noFarm?: boolean;
    filters?: {
        search?: string;
        breeding_method?: string;
        pregnancy_status?: string;
        from_date?: string;
        to_date?: string;
    };
    breedingMethodOptions?: FilterOption[];
    pregnancyStatusOptions?: FilterOption[];
}

export default function Index({ breedingRecords, stats, noFarm, filters = {}, breedingMethodOptions = [], pregnancyStatusOptions = [] }: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        breeding_method: filters.breeding_method || '',
        pregnancy_status: filters.pregnancy_status || '',
        from_date: filters.from_date || '',
        to_date: filters.to_date || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this breeding record?')) {
            router.delete(`/breeding-records/${id}`);
        }
    };

    const handleInputChange = (field: keyof typeof localFilters, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        router.get('/breeding-records', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = {
            search: '',
            breeding_method: '',
            pregnancy_status: '',
            from_date: '',
            to_date: '',
        };
        setLocalFilters(cleared);
        router.get('/breeding-records', {}, {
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
                            Breeding Records
                        </h2>
                    </div>
                    <Link href="/breeding-records/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Breeding Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Breeding Records" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view breeding records.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-pink-500 via-rose-500 to-red-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-pink-100">Total Records</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Baby className="h-6 w-6" />
                                        {stats.total_records || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Pregnant</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <CheckCircle className="h-6 w-6" />
                                        {stats.pregnant || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-amber-100">Not Pregnant</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Clock className="h-6 w-6" />
                                        {stats.not_pregnant || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Recent (90 days)</CardDescription>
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
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                                <div className="space-y-2">
                                    <Label htmlFor="search">Search</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="search"
                                            placeholder="Animal name, ID..."
                                            value={localFilters.search}
                                            onChange={(e) => handleInputChange('search', e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="breeding_method">Breeding Method</Label>
                                    <Select
                                        value={localFilters.breeding_method}
                                        onValueChange={(value) => handleInputChange('breeding_method', value)}
                                    >
                                        <SelectTrigger id="breeding_method">
                                            <SelectValue placeholder="All methods" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All methods</SelectItem>
                                            {breedingMethodOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="pregnancy_status">Pregnancy Status</Label>
                                    <Select
                                        value={localFilters.pregnancy_status}
                                        onValueChange={(value) => handleInputChange('pregnancy_status', value)}
                                    >
                                        <SelectTrigger id="pregnancy_status">
                                            <SelectValue placeholder="All statuses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All statuses</SelectItem>
                                            {pregnancyStatusOptions.map((option) => (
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
                        <CardTitle>Breeding Records</CardTitle>
                        <CardDescription>
                            Track breeding and reproduction records
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Female</TableHead>
                                    <TableHead>Male</TableHead>
                                    <TableHead>Method</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {breedingRecords.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No breeding records found. Create your first breeding record to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    breedingRecords.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.breeding_date).toLocaleDateString()}</TableCell>
                                            <TableCell>{record.female_animal?.name || record.female_animal?.animal_id}</TableCell>
                                            <TableCell>{record.male_animal ? (record.male_animal.name || record.male_animal.animal_id) : '-'}</TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">
                                                    {record.breeding_method.replace('_', ' ')}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {record.pregnancy_status && (
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        record.pregnancy_status === 'pregnant' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {record.pregnancy_status}
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/breeding-records/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/breeding-records/${record.id}/edit`}>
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

                        {breedingRecords.links && breedingRecords.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {breedingRecords.from} to {breedingRecords.to} of {breedingRecords.total} records
                                </div>
                                <div className="flex gap-2">
                                    {breedingRecords.links.map((link, index) => (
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

