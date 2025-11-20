import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, Eye, Edit, Trash2, AlertTriangle, Boxes, ShieldAlert, Clock, DollarSign, PackageSearch, Layers, Filter } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useEffect, useState } from 'react';

interface InventoryItem {
    id: number;
    name: string;
    category: string;
    unit: string;
    quantity: number;
    minimum_stock_level: number;
    unit_cost: number;
    currency: string;
    supplier: string;
    storage_location: string;
    expiry_date: string;
}

interface InventoryStats {
    total_items: number;
    total_quantity: number;
    low_stock_items: number;
    out_of_stock: number;
    expiring_soon: number;
    categories: { category: string; count: number }[];
    total_value: { currency: string; total: number }[];
    sold_quantity: number;
    sold_value: { currency: string; total: number }[];
}

interface Props {
    inventory: PaginatedData<InventoryItem>;
    noFarm?: boolean;
    stats?: InventoryStats;
    filters?: Record<string, string | null>;
    categories?: string[];
    storageLocations?: string[];
    statusOptions?: { value: string; label: string }[];
}

export default function Index({
    inventory,
    noFarm,
    stats,
    filters = {},
    categories = [],
    storageLocations = [],
    statusOptions = [],
}: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this inventory item?')) {
            router.delete(`/inventory/${id}`);
        }
    };

    const isLowStock = (item: InventoryItem) => {
        return item.minimum_stock_level && item.quantity <= item.minimum_stock_level;
    };

    const statsData: InventoryStats = stats || {
        total_items: inventory.total ?? 0,
        total_quantity: 0,
        low_stock_items: 0,
        out_of_stock: 0,
        expiring_soon: 0,
        categories: [],
        total_value: [],
        sold_quantity: 0,
        sold_value: [],
    };

    const formatNumber = (value: number | null | undefined): string => {
        if (!value && value !== 0) {
            return '0';
        }
        return value.toLocaleString();
    };

    const [localFilters, setLocalFilters] = useState({
        name: filters.name ?? '',
        category: filters.category ?? '',
        storage_location: filters.storage_location ?? '',
        status: filters.status ?? '',
    });

    useEffect(() => {
        setLocalFilters({
            name: filters.name ?? '',
            category: filters.category ?? '',
            storage_location: filters.storage_location ?? '',
            status: filters.status ?? '',
        });
    }, [filters]);

    const handleInputChange = (field: keyof typeof localFilters, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        router.get('/inventory', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = {
            name: '',
            category: '',
            storage_location: '',
            status: '',
        };
        setLocalFilters(cleared);
        router.get('/inventory', cleared, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Warehouse</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Inventory
                        </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link href="/inventory/create">
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Inventory
                            </Button>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Inventory" />

            {noFarm ? (
                <div className="px-4 py-12 sm:px-6 lg:px-8">
                    <Card className="max-w-3xl">
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view inventory.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <Card className="border-0 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-orange-400 text-white shadow-xl">
                        <CardContent className="flex flex-col gap-6 p-6">
                            <div className="flex flex-wrap justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2 text-sm uppercase tracking-wide text-white/80">
                                        <PackageSearch className="h-4 w-4" />
                                        Inventory Management
                                    </div>
                                    <h3 className="text-3xl font-semibold mt-1">Manage your stock levels</h3>
                                    <p className="text-sm text-white/80">
                                        Track movement across branches, warehouses, and storage zones.
                                    </p>
                                </div>
                           
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid gap-4 lg:grid-cols-6">
                        <Card className="col-span-2 border border-purple-100 bg-white shadow-sm">
                            <CardHeader className="pb-2">
                                <CardDescription>Total Items</CardDescription>
                                <CardTitle className="text-3xl">{formatNumber(statsData.total_items)}</CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs text-gray-500 flex items-center gap-1">
                                <Boxes className="h-4 w-4 text-purple-500" />
                                Tracked products
                            </CardContent>
                        </Card>
                        <Card className="col-span-2 border border-green-100 bg-white">
                            <CardHeader className="pb-2">
                                <CardDescription>Total Quantity</CardDescription>
                                <CardTitle className="text-3xl">{formatNumber(statsData.total_quantity)}</CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs text-gray-500 flex items-center gap-1">
                                <Layers className="h-4 w-4 text-green-500" />
                                Across all categories
                            </CardContent>
                        </Card>
                        <Card className="col-span-2 border border-indigo-100 bg-white">
                            <CardHeader className="pb-2">
                                <CardDescription>Total Value</CardDescription>
                                <CardTitle className="text-2xl">
                                    {statsData.total_value.length
                                        ? statsData.total_value
                                              .map((value) => `${value.currency} ${value.total.toLocaleString(undefined, { maximumFractionDigits: 2 })}`)
                                              .join(' · ')
                                        : 'N/A'}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs text-gray-500 flex items-center gap-1">
                                <DollarSign className="h-4 w-4 text-indigo-500" />
                                Based on quantity × unit cost
                            </CardContent>
                        </Card>
                        <Card className="border border-amber-100 bg-white">
                            <CardHeader className="pb-2">
                                <CardDescription>Low Stock</CardDescription>
                                <CardTitle className="text-3xl text-amber-600">{formatNumber(statsData.low_stock_items)}</CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs text-gray-500 flex items-center gap-1">
                                <ShieldAlert className="h-4 w-4 text-amber-500" />
                                Below minimum levels
                            </CardContent>
                        </Card>
                        <Card className="border border-rose-100 bg-white">
                            <CardHeader className="pb-2">
                                <CardDescription>Out of Stock</CardDescription>
                                <CardTitle className="text-3xl text-rose-600">{formatNumber(statsData.out_of_stock)}</CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs text-gray-500 flex items-center gap-1">
                                <AlertTriangle className="h-4 w-4 text-rose-500" />
                                Requires replenishment
                            </CardContent>
                        </Card>
                        <Card className="border border-orange-100 bg-white">
                            <CardHeader className="pb-2">
                                <CardDescription>Expiring Soon</CardDescription>
                                <CardTitle className="text-3xl text-orange-600">{formatNumber(statsData.expiring_soon)}</CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs text-gray-500 flex items-center gap-1">
                                <Clock className="h-4 w-4 text-orange-500" />
                                Within 30 days
                            </CardContent>
                        </Card>
                        <Card className="col-span-2 border border-emerald-100 bg-white">
                            <CardHeader className="pb-2">
                                <CardDescription>Items Sold</CardDescription>
                                <CardTitle className="text-2xl">
                                    {formatNumber(statsData.sold_quantity)} units
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs text-gray-500 flex flex-col gap-1">
                                <div className="flex items-center gap-1">
                                    <DollarSign className="h-4 w-4 text-emerald-500" />
                                    {statsData.sold_value.length
                                        ? statsData.sold_value
                                              .map((value) => `${value.currency} ${value.total.toLocaleString(undefined, { maximumFractionDigits: 2 })}`)
                                              .join(' · ')
                                        : 'No sales recorded'}
                                </div>
                                <span className="text-gray-400">Cumulative sold value</span>
                            </CardContent>
                        </Card>
                    </div>

                    {statsData.categories.length > 0 && (
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle>Category Distribution</CardTitle>
                                <CardDescription>Top categories by number of items</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                                    {statsData.categories.map((category) => (
                                        <div
                                            key={category.category}
                                            className="flex items-center justify-between rounded-lg border p-3 bg-white shadow-sm"
                                        >
                                            <div>
                                                <p className="text-sm font-medium capitalize text-gray-800">
                                                    {category.category || 'Uncategorized'}
                                                </p>
                                                <p className="text-xs text-gray-500">Items tracked</p>
                                            </div>
                                            <Badge variant="outline">{category.count}</Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                    <Filter className="h-4 w-4 text-blue-500" />
                                    Filters
                                </CardTitle>
                                <CardDescription>Refine by item, category, location, or stock status</CardDescription>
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
                                <Label htmlFor="filter-name">Item Name</Label>
                                <Input
                                    id="filter-name"
                                    placeholder="Search by item name"
                                    value={localFilters.name}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Category</Label>
                                <Select
                                    value={localFilters.category || 'all'}
                                    onValueChange={(value) => handleInputChange('category', value === 'all' ? '' : value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Categories" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Categories</SelectItem>
                                        {categories.map((category) => (
                                            <SelectItem key={category} value={category}>
                                                {category}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Storage Location</Label>
                                <Select
                                    value={localFilters.storage_location || 'all'}
                                    onValueChange={(value) =>
                                        handleInputChange('storage_location', value === 'all' ? '' : value)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Locations" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Locations</SelectItem>
                                        {storageLocations.map((location) => (
                                            <SelectItem key={location} value={location}>
                                                {location}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select
                                    value={localFilters.status || 'all'}
                                    onValueChange={(value) => handleInputChange('status', value === 'all' ? '' : value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        {statusOptions.map((status) => (
                                            <SelectItem key={status.value} value={status.value}>
                                                {status.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="w-full shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-lg font-semibold text-gray-900">Inventory Management</CardTitle>
                            <CardDescription>
                                Manage your stock and track levels across all categories
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead>Unit</TableHead>
                                    <TableHead>Unit Cost</TableHead>
                                    <TableHead>Storage Location</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {inventory.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                            No inventory items found. Create your first item to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    inventory.data.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">{item.name}</TableCell>
                                            <TableCell className="capitalize">{item.category}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    {item.quantity}
                                                    {isLowStock(item) && (
                                                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>{item.unit}</TableCell>
                                            <TableCell>
                                                {item.unit_cost 
                                                    ? `${item.currency} ${item.unit_cost.toLocaleString()}` 
                                                    : '-'}
                                            </TableCell>
                                            <TableCell>{item.storage_location || '-'}</TableCell>
                                            <TableCell>
                                                {isLowStock(item) ? (
                                                    <Badge variant="destructive" className="bg-amber-100 text-amber-700 hover:bg-amber-100">
                                                        Low Stock
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                                        In Stock
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/inventory/${item.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/inventory/${item.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => handleDelete(item.id)}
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

                        {inventory.links && inventory.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {inventory.from} to {inventory.to} of {inventory.total} items
                                </div>
                                <div className="flex gap-2">
                                    {inventory.links.map((link, index) => (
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

