import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';

interface Supplier {
    id: number;
    name: string;
}

interface Contract {
    id: number;
    title: string;
}

interface OrderItem {
    id?: number;
    item_name: string;
    description: string;
    sku: string;
    quantity: string;
    unit: string;
    unit_price: string;
}

interface PurchaseOrder {
    id: number;
    supplier_id: number;
    supplier_contract_id?: number;
    order_date: string;
    expected_delivery_date?: string;
    status: string;
    priority: string;
    delivery_address?: string;
    notes?: string;
    subtotal: number;
    tax_amount: number;
    shipping_cost: number;
    currency: string;
    items: OrderItem[];
}

interface Props {
    purchaseOrder: PurchaseOrder;
    suppliers?: Supplier[];
    contracts?: Contract[];
}

export default function Edit({ purchaseOrder, suppliers = [], contracts = [] }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        supplier_id: String(purchaseOrder.supplier_id),
        supplier_contract_id: purchaseOrder.supplier_contract_id ? String(purchaseOrder.supplier_contract_id) : '',
        order_date: purchaseOrder.order_date,
        expected_delivery_date: purchaseOrder.expected_delivery_date || '',
        status: purchaseOrder.status,
        priority: purchaseOrder.priority,
        delivery_address: purchaseOrder.delivery_address || '',
        notes: purchaseOrder.notes || '',
        subtotal: String(purchaseOrder.subtotal),
        tax_amount: String(purchaseOrder.tax_amount),
        shipping_cost: String(purchaseOrder.shipping_cost),
        currency: purchaseOrder.currency,
        items: purchaseOrder.items.map(item => ({
            ...item,
            quantity: String(item.quantity),
            unit_price: String(item.unit_price),
        })) as OrderItem[],
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/purchase-orders/${purchaseOrder.id}`);
    };

    const addItem = () => {
        setData('items', [...data.items, { item_name: '', description: '', sku: '', quantity: '1', unit: 'piece', unit_price: '0' }]);
    };

    const removeItem = (index: number) => {
        setData('items', data.items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: keyof OrderItem, value: string) => {
        const newItems = [...data.items];
        newItems[index] = { ...newItems[index], [field]: value };
        setData('items', newItems);
    };

    const calculateSubtotal = () => {
        return data.items.reduce((sum, item) => {
            return sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0);
        }, 0);
    };

    const calculateTotal = () => {
        const subtotal = calculateSubtotal();
        const tax = parseFloat(data.tax_amount) || 0;
        const shipping = parseFloat(data.shipping_cost) || 0;
        return subtotal + tax + shipping;
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/purchase-orders/${purchaseOrder.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Purchase Order
                    </h2>
                </div>
            }
        >
            <Head title="Edit Purchase Order" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Purchase Order Information</CardTitle>
                    <CardDescription>
                        Update the details for this purchase order
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="supplier_id">Supplier *</Label>
                                <Select
                                    value={data.supplier_id}
                                    onValueChange={(value) => setData('supplier_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {suppliers.map((supplier) => (
                                            <SelectItem key={supplier.id} value={String(supplier.id)}>
                                                {supplier.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="supplier_contract_id">Contract (Optional)</Label>
                                <Select
                                    value={data.supplier_contract_id ? String(data.supplier_contract_id) : undefined}
                                    onValueChange={(value) => setData('supplier_contract_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a contract" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {contracts.map((contract) => (
                                            <SelectItem key={contract.id} value={String(contract.id)}>
                                                {contract.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="order_date">Order Date *</Label>
                                <Input
                                    id="order_date"
                                    type="date"
                                    value={data.order_date}
                                    onChange={(e) => setData('order_date', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="expected_delivery_date">Expected Delivery Date</Label>
                                <Input
                                    id="expected_delivery_date"
                                    type="date"
                                    value={data.expected_delivery_date}
                                    onChange={(e) => setData('expected_delivery_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Status *</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) => setData('status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="approved">Approved</SelectItem>
                                        <SelectItem value="ordered">Ordered</SelectItem>
                                        <SelectItem value="in_transit">In Transit</SelectItem>
                                        <SelectItem value="delivered">Delivered</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="priority">Priority *</Label>
                                <Select
                                    value={data.priority}
                                    onValueChange={(value) => setData('priority', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="normal">Normal</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                        <SelectItem value="urgent">Urgent</SelectItem>
                                    </SelectContent>
                                </Select>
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

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="delivery_address">Delivery Address</Label>
                                <textarea
                                    id="delivery_address"
                                    value={data.delivery_address}
                                    onChange={(e) => setData('delivery_address', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <Label>Order Items *</Label>
                                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Item
                                </Button>
                            </div>

                            {data.items.map((item, index) => (
                                <Card key={index}>
                                    <CardContent className="pt-6">
                                        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                                            <div className="md:col-span-2 space-y-2">
                                                <Label>Item Name *</Label>
                                                <Input
                                                    value={item.item_name}
                                                    onChange={(e) => updateItem(index, 'item_name', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Quantity *</Label>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    value={item.quantity}
                                                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Unit *</Label>
                                                <Input
                                                    value={item.unit}
                                                    onChange={(e) => updateItem(index, 'unit', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Unit Price *</Label>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    value={item.unit_price}
                                                    onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Total</Label>
                                                <Input
                                                    value={(parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0)}
                                                    disabled
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>&nbsp;</Label>
                                                {data.items.length > 1 && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => removeItem(index)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-red-600" />
                                                    </Button>
                                                )}
                                            </div>
                                            <div className="md:col-span-2 space-y-2">
                                                <Label>SKU</Label>
                                                <Input
                                                    value={item.sku}
                                                    onChange={(e) => updateItem(index, 'sku', e.target.value)}
                                                />
                                            </div>
                                            <div className="md:col-span-4 space-y-2">
                                                <Label>Description</Label>
                                                <Input
                                                    value={item.description}
                                                    onChange={(e) => updateItem(index, 'description', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="subtotal">Subtotal</Label>
                                <Input
                                    id="subtotal"
                                    type="number"
                                    step="0.01"
                                    value={calculateSubtotal().toFixed(2)}
                                    onChange={(e) => setData('subtotal', e.target.value)}
                                    required
                                    readOnly
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="tax_amount">Tax Amount</Label>
                                <Input
                                    id="tax_amount"
                                    type="number"
                                    step="0.01"
                                    value={data.tax_amount}
                                    onChange={(e) => setData('tax_amount', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="shipping_cost">Shipping Cost</Label>
                                <Input
                                    id="shipping_cost"
                                    type="number"
                                    step="0.01"
                                    value={data.shipping_cost}
                                    onChange={(e) => setData('shipping_cost', e.target.value)}
                                />
                            </div>
                            <div className="md:col-span-3 space-y-2">
                                <Label>Total Amount</Label>
                                <Input
                                    value={calculateTotal().toFixed(2)}
                                    disabled
                                    className="text-lg font-semibold"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">Notes</Label>
                            <textarea
                                id="notes"
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href={`/purchase-orders/${purchaseOrder.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Purchase Order'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

