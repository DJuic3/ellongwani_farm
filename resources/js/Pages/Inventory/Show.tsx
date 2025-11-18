import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { ArrowLeft, Edit, Calendar, MapPin, Package, AlertTriangle, ClipboardList, Layers, DollarSign, Bookmark } from 'lucide-react';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';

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
    notes: string;
}

interface HistoryEntry {
    id: number;
    sale_number: string;
    customer: string;
    farm?: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    sale_date: string;
}

interface Summary {
    initial_stock: number;
    current_stock: number;
    total_sold: number;
}

interface Props {
    inventory: InventoryItem;
    history?: HistoryEntry[];
    summary?: Summary;
}

export default function Show({ inventory, history = [], summary }: Props) {
    const isLowStock = inventory.minimum_stock_level && inventory.quantity <= inventory.minimum_stock_level;
    const isExpired = inventory.expiry_date && new Date(inventory.expiry_date) < new Date();
    const formatNumber = (value: number | null | undefined) =>
        value || value === 0 ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : 'N/A';

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link href="/inventory">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <p className="text-xs uppercase tracking-wide text-gray-500">Inventory Item</p>
                            <h2 className="text-xl font-semibold leading-tight text-gray-900">
                                {inventory.name}
                            </h2>
                        </div>
                    </div>
                    <Link href={`/inventory/${inventory.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Item
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Inventory: ${inventory.name}`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <Card className="border-0 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-orange-400 text-white shadow-xl">
                    <CardContent className="p-6 flex flex-col gap-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <ClipboardList className="h-5 w-5 text-white/80" />
                            <p className="text-sm uppercase tracking-wide text-white/80">
                                SKU #{inventory.id}
                            </p>
                        </div>
                        <h3 className="text-3xl font-semibold">{inventory.name}</h3>
                        <div className="flex flex-wrap gap-2 text-sm">
                            {inventory.category && <Badge variant="secondary" className="bg-white/20 text-white border-white/30">{inventory.category}</Badge>}
                            {inventory.storage_location && (
                                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                                    {inventory.storage_location}
                                </Badge>
                            )}
                            <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                                {isLowStock ? 'Low Stock' : 'In Stock'}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Quantity on Hand</CardDescription>
                            <CardTitle className="text-3xl flex items-center gap-2">
                                <Package className="h-5 w-5 text-indigo-500" />
                                {formatNumber(inventory.quantity)} {inventory.unit}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-gray-500">
                            Minimum level: {formatNumber(inventory.minimum_stock_level)} {inventory.unit}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Unit Cost</CardDescription>
                            <CardTitle className="text-3xl flex items-center gap-2">
                                <DollarSign className="h-5 w-5 text-green-500" />
                                {inventory.unit_cost ? `${inventory.currency} ${formatNumber(inventory.unit_cost)}` : 'N/A'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-gray-500">
                            Total value approx: {inventory.unit_cost ? `${inventory.currency} ${(inventory.unit_cost * inventory.quantity).toLocaleString(undefined, { maximumFractionDigits: 2 })}` : 'N/A'}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Supplier</CardDescription>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Layers className="h-5 w-5 text-blue-500" />
                                {inventory.supplier || 'Not specified'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-gray-500">
                            {inventory.storage_location ? `Stored at ${inventory.storage_location}` : 'No storage notes'}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Expiry</CardDescription>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-rose-500" />
                                {inventory.expiry_date
                                    ? new Date(inventory.expiry_date).toLocaleDateString()
                                    : 'No expiry'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-gray-500">
                            {isExpired ? (
                                <Badge variant="destructive">Expired</Badge>
                            ) : inventory.expiry_date ? (
                                'Within safe window'
                            ) : (
                                'No tracking required'
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Detailed Information</CardTitle>
                        <CardDescription>Additional metadata for audits and logistics</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-6 md:grid-cols-2">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Bookmark className="h-4 w-4" />
                                Category
                            </p>
                            <p className="text-lg capitalize">{inventory.category || '—'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                Storage Location
                            </p>
                            <p className="text-lg">{inventory.storage_location || '—'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Stock Status</p>
                            {isLowStock ? (
                                <Badge variant="destructive" className="bg-amber-100 text-amber-700 hover:bg-amber-100">
                                    Low Stock
                                </Badge>
                            ) : (
                                <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                    In Stock
                                </Badge>
                            )}
                        </div>
                        {inventory.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg text-gray-700">{inventory.notes}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Initial Stock</CardDescription>
                            <CardTitle className="text-2xl">
                                {summary ? formatNumber(summary.initial_stock) : formatNumber(inventory.quantity)}
                                <span className="text-base text-gray-500 ml-2">{inventory.unit}</span>
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Total Sold</CardDescription>
                            <CardTitle className="text-2xl text-rose-600">
                                {summary ? formatNumber(summary.total_sold) : '0'}
                                <span className="text-base text-gray-500 ml-2">{inventory.unit}</span>
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Current Stock</CardDescription>
                            <CardTitle className="text-2xl text-emerald-600">
                                {summary ? formatNumber(summary.current_stock) : formatNumber(inventory.quantity)}
                                <span className="text-base text-gray-500 ml-2">{inventory.unit}</span>
                            </CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Recent Sale History</CardTitle>
                        <CardDescription>Last 10 sales for this item</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {history.length === 0 ? (
                            <div className="py-8 text-center text-sm text-gray-500">No sales recorded for this product yet.</div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Sale</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Farm</TableHead>
                                        <TableHead className="text-right">Quantity</TableHead>
                                        <TableHead className="text-right">Unit Price</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                        <TableHead>Date</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {history.map((entry) => (
                                        <TableRow key={entry.id}>
                                            <TableCell className="font-medium">{entry.sale_number}</TableCell>
                                            <TableCell>{entry.customer}</TableCell>
                                            <TableCell>{entry.farm || '—'}</TableCell>
                                            <TableCell className="text-right">
                                                {formatNumber(entry.quantity)} {inventory.unit}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {inventory.currency} {entry.unit_price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {inventory.currency} {entry.total_price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                            </TableCell>
                                            <TableCell>{new Date(entry.sale_date).toLocaleDateString()}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

