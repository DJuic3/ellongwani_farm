import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface InventoryItem {
    id: number;
    name: string;
    category: string;
    unit: string;
    quantity: number;
    total_eggs_collected?: number | null;
    breakages?: number | null;
    production?: number | null;
    laying_percentage?: number | null;
    minimum_stock_level: number;
    unit_cost: number;
    currency: string;
    supplier: string;
    storage_location: string;
    expiry_date: string;
    notes: string;
}

interface Props {
    inventory: InventoryItem;
}

export default function Edit({ inventory }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: inventory.name,
        category: inventory.category,
        unit: inventory.unit,
        quantity: inventory.quantity.toString(),
        total_eggs_collected: inventory.total_eggs_collected?.toString() || '',
        breakages: inventory.breakages?.toString() || '',
        production: inventory.production?.toString() || '',
        laying_percentage: inventory.laying_percentage?.toString() || '',
        minimum_stock_level: inventory.minimum_stock_level?.toString() || '',
        unit_cost: inventory.unit_cost?.toString() || '',
        currency: inventory.currency,
        supplier: inventory.supplier || '',
        storage_location: inventory.storage_location || '',
        expiry_date: inventory.expiry_date || '',
        notes: inventory.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/inventory/${inventory.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/inventory/${inventory.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Inventory Item
                    </h2>
                </div>
            }
        >
            <Head title="Edit Inventory Item" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Inventory Item Information</CardTitle>
                    <CardDescription>
                        Update the details for this inventory item
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="name">Item Name *</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-600">{errors.name}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category">Category *</Label>
                                <Select
                                    value={data.category}
                                    onValueChange={(value) => setData('category', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="feed">Feed</SelectItem>
                                        <SelectItem value="fertilizer">Fertilizer</SelectItem>
                                        <SelectItem value="seed">Seed</SelectItem>
                                        <SelectItem value="pesticide">Pesticide</SelectItem>
                                        <SelectItem value="equipment">Equipment</SelectItem>
                                        <SelectItem value="supplies">Supplies</SelectItem>
                                        <SelectItem value="eggs">Eggs</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="unit">Unit *</Label>
                                <Input
                                    id="unit"
                                    value={data.unit}
                                    onChange={(e) => setData('unit', e.target.value)}
                                    required
                                />
                                {errors.unit && (
                                    <p className="text-sm text-red-600">{errors.unit}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="quantity">Quantity *</Label>
                                <Input
                                    id="quantity"
                                    type="number"
                                    step="0.01"
                                    value={data.quantity}
                                    onChange={(e) => setData('quantity', e.target.value)}
                                    required
                                />
                                {errors.quantity && (
                                    <p className="text-sm text-red-600">{errors.quantity}</p>
                                )}
                            </div>

                            {data.category === 'eggs' && (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="total_eggs_collected">Total Eggs Collected</Label>
                                        <Input
                                            id="total_eggs_collected"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.total_eggs_collected}
                                            onChange={(e) => setData('total_eggs_collected', e.target.value)}
                                        />
                                        {errors.total_eggs_collected && (
                                            <p className="text-sm text-red-600">{errors.total_eggs_collected}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="breakages">Breakages</Label>
                                        <Input
                                            id="breakages"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.breakages}
                                            onChange={(e) => setData('breakages', e.target.value)}
                                        />
                                        {errors.breakages && (
                                            <p className="text-sm text-red-600">{errors.breakages}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="production">Production</Label>
                                        <Input
                                            id="production"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.production}
                                            onChange={(e) => setData('production', e.target.value)}
                                        />
                                        {errors.production && (
                                            <p className="text-sm text-red-600">{errors.production}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="laying_percentage">Laying %</Label>
                                        <Input
                                            id="laying_percentage"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="100"
                                            value={data.laying_percentage}
                                            onChange={(e) => setData('laying_percentage', e.target.value)}
                                        />
                                        {errors.laying_percentage && (
                                            <p className="text-sm text-red-600">{errors.laying_percentage}</p>
                                        )}
                                    </div>
                                </>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="minimum_stock_level">Minimum Stock Level</Label>
                                <Input
                                    id="minimum_stock_level"
                                    type="number"
                                    step="0.01"
                                    value={data.minimum_stock_level}
                                    onChange={(e) => setData('minimum_stock_level', e.target.value)}
                                />
                                {errors.minimum_stock_level && (
                                    <p className="text-sm text-red-600">{errors.minimum_stock_level}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="unit_cost">Unit Cost</Label>
                                <Input
                                    id="unit_cost"
                                    type="number"
                                    step="0.01"
                                    value={data.unit_cost}
                                    onChange={(e) => setData('unit_cost', e.target.value)}
                                />
                                {errors.unit_cost && (
                                    <p className="text-sm text-red-600">{errors.unit_cost}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="currency">Currency *</Label>
                                <Select
                                    value={data.currency}
                                    onValueChange={(value) => setData('currency', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="USD">USD</SelectItem>
                                        <SelectItem value="ZAR">ZAR</SelectItem>
                                        <SelectItem value="ZIG">ZIG</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="supplier">Supplier</Label>
                                <Input
                                    id="supplier"
                                    value={data.supplier}
                                    onChange={(e) => setData('supplier', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="storage_location">Storage Location</Label>
                                <Input
                                    id="storage_location"
                                    value={data.storage_location}
                                    onChange={(e) => setData('storage_location', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="expiry_date">Expiry Date</Label>
                                <Input
                                    id="expiry_date"
                                    type="date"
                                    value={data.expiry_date}
                                    onChange={(e) => setData('expiry_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href={`/inventory/${inventory.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Item'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

