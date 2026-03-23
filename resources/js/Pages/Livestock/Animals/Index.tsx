import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, Eye, Edit, Trash2, Package, Activity, Users, TrendingUp, Filter, Search } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useEffect, useState } from 'react';

interface Animal {
    id: number;
    animal_id: string;
    display_order: number;
    name: string;
    type: string;
    breed: string;
    quantity: number;
    gender: string;
    status: string;
    location: string;
    date_of_birth: string;
}

interface Stats {
    total_animals: number;
    active_animals: number;
    by_type: Record<string, number>;
    by_gender: Record<string, number>;
    by_status: Record<string, number>;
}

interface FilterOption {
    value: string;
    label: string;
}

interface Props {
    animals: PaginatedData<Animal>;
    stats?: Stats;
    noFarm?: boolean;
    filters?: {
        search?: string;
        type?: string;
        gender?: string;
        status?: string;
    };
    typeOptions?: FilterOption[];
    genderOptions?: FilterOption[];
    statusOptions?: FilterOption[];
}

export default function Index({ animals, stats, noFarm, filters = {}, typeOptions = [], genderOptions = [], statusOptions = [] }: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        type: filters.type || '',
        gender: filters.gender || '',
        status: filters.status || '',
    });
    const [orderInputs, setOrderInputs] = useState<Record<number, string>>({});

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this animal?')) {
            router.delete(`/animals/${id}`);
        }
    };

    const handleInputChange = (field: keyof typeof localFilters, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        router.get('/animals', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = {
            search: '',
            type: '',
            gender: '',
            status: '',
        };
        setLocalFilters(cleared);
        router.get('/animals', {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    useEffect(() => {
        const nextState: Record<number, string> = {};
        animals.data.forEach((animal) => {
            nextState[animal.id] = String(animal.display_order ?? 0);
        });
        setOrderInputs(nextState);
    }, [animals.data]);

    const saveOrder = () => {
        const orders: Record<number, number> = {};
        Object.entries(orderInputs).forEach(([id, value]) => {
            const parsed = Number.parseInt(value, 10);
            if (!Number.isNaN(parsed) && parsed > 0) {
                orders[Number(id)] = parsed;
            }
        });

        router.post(route('animals.reorder'), { orders }, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const typeCounts = typeOptions.map((option) => ({
        ...option,
        count: stats?.by_type?.[option.value] ?? 0,
    }));

    const statusCounts = statusOptions.map((option) => ({
        ...option,
        count: stats?.by_status?.[option.value] ?? 0,
    }));

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Livestock</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Animals
                        </h2>
                    </div>
                    <Link href="/animals/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Animal
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Animals" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view animals.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                                <Card className="border-0 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white shadow-lg">
                                    <CardHeader className="pb-2">
                                        <CardDescription className="text-blue-100">Total Animals</CardDescription>
                                        <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                            <Package className="h-6 w-6" />
                                            {stats.total_animals || 0}
                                        </CardTitle>
                                    </CardHeader>
                                </Card>

                                <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                    <CardHeader className="pb-2">
                                        <CardDescription className="text-emerald-100">Active Animals</CardDescription>
                                        <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                            <Activity className="h-6 w-6" />
                                            {stats.active_animals || 0}
                                        </CardTitle>
                                    </CardHeader>
                                </Card>

                                <Card className="border-0 bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-500 text-white shadow-lg">
                                    <CardHeader className="pb-2">
                                        <CardDescription className="text-purple-100">Types</CardDescription>
                                        <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                            <Users className="h-6 w-6" />
                                            {Object.keys(stats.by_type || {}).length}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="text-xs text-purple-100">
                                        {Object.entries(stats.by_type || {}).slice(0, 3).map(([type, count]) => (
                                            <div key={type} className="capitalize">{type}: {count}</div>
                                        ))}
                                    </CardContent>
                                </Card>

                                <Card className="border-0 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-lg">
                                    <CardHeader className="pb-2">
                                        <CardDescription className="text-amber-100">Status Breakdown</CardDescription>
                                        <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                            <TrendingUp className="h-6 w-6" />
                                            {Object.keys(stats.by_status || {}).length}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="text-xs text-amber-100">
                                        {Object.entries(stats.by_status || {}).slice(0, 3).map(([status, count]) => (
                                            <div key={status} className="capitalize">{status}: {count}</div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </div>

                            <Card>
                                <CardHeader>
                                    <CardTitle>All Livestock Types</CardTitle>
                                    <CardDescription>
                                        Total quantity per type across this farm.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                                        {typeCounts.map((item) => (
                                            <div
                                                key={item.value}
                                                className="rounded-lg border bg-muted/20 px-4 py-3"
                                            >
                                                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                                    {item.label}
                                                </p>
                                                <p className="mt-1 text-2xl font-semibold">{item.count}</p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Status Breakdown</CardTitle>
                                    <CardDescription>
                                        Total quantity by animal status.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                        {statusCounts.map((item) => (
                                            <div
                                                key={item.value}
                                                className="rounded-lg border bg-muted/20 px-4 py-3"
                                            >
                                                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                                    {item.label}
                                                </p>
                                                <p className="mt-1 text-2xl font-semibold">{item.count}</p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </>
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
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                                <div className="space-y-2">
                                    <Label htmlFor="search">Search</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="search"
                                            placeholder="Name, ID, breed..."
                                            value={localFilters.search}
                                            onChange={(e) => handleInputChange('search', e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="type">Type</Label>
                                    <Select
                                        value={localFilters.type}
                                        onValueChange={(value) => handleInputChange('type', value)}
                                    >
                                        <SelectTrigger id="type">
                                            <SelectValue placeholder="All types" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {typeOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="gender">Gender</Label>
                                    <Select
                                        value={localFilters.gender}
                                        onValueChange={(value) => handleInputChange('gender', value)}
                                    >
                                        <SelectTrigger id="gender">
                                            <SelectValue placeholder="All genders" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {genderOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={localFilters.status}
                                        onValueChange={(value) => handleInputChange('status', value)}
                                    >
                                        <SelectTrigger id="status">
                                            <SelectValue placeholder="All statuses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {statusOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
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

                    <div className="flex justify-end">
                        <Button onClick={saveOrder} variant="outline">
                            Save List Order
                        </Button>
                    </div>

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Livestock Management</CardTitle>
                            <CardDescription>
                                Manage your farm animals and track their records
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Order</TableHead>
                                    <TableHead>Animal ID</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Breed</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead>Gender</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {animals.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                                            No animals found. Create your first animal to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    animals.data.map((animal) => (
                                        <TableRow key={animal.id}>
                                            <TableCell className="w-[110px]">
                                                <Input
                                                    type="number"
                                                    min="1"
                                                    value={orderInputs[animal.id] ?? ''}
                                                    onChange={(e) => setOrderInputs((prev) => ({
                                                        ...prev,
                                                        [animal.id]: e.target.value,
                                                    }))}
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium">{animal.animal_id}</TableCell>
                                            <TableCell>{animal.name || '-'}</TableCell>
                                            <TableCell className="capitalize">{animal.type}</TableCell>
                                            <TableCell>{animal.breed || '-'}</TableCell>
                                            <TableCell>{animal.quantity ?? 1}</TableCell>
                                            <TableCell className="capitalize">{animal.gender || '-'}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    animal.status === 'active' 
                                                        ? 'bg-green-100 text-green-800' 
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {animal.status}
                                                </span>
                                            </TableCell>
                                            <TableCell>{animal.location || '-'}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/animals/${animal.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/animals/${animal.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => handleDelete(animal.id)}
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

                        {animals.links && animals.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {animals.from} to {animals.to} of {animals.total} animals
                                </div>
                                <div className="flex gap-2">
                                    {animals.links.map((link, index) => (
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

