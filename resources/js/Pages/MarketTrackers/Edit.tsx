import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface MarketTracker {
    id: number;
    product_name: string;
    product_type: string;
    tracking_date: string;
    market_price: number;
    currency: string;
    sales_channel: string;
    location: string;
    unit: string;
    demand_level: number;
    competitor_analysis: string;
    notes: string;
    source: string;
}

interface Props {
    marketTracker: MarketTracker;
}

export default function Edit({ marketTracker }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        product_name: marketTracker.product_name,
        product_type: marketTracker.product_type,
        tracking_date: marketTracker.tracking_date,
        market_price: marketTracker.market_price.toString(),
        currency: marketTracker.currency,
        sales_channel: marketTracker.sales_channel,
        location: marketTracker.location || '',
        unit: marketTracker.unit || 'kg',
        demand_level: marketTracker.demand_level?.toString() || '',
        competitor_analysis: marketTracker.competitor_analysis || '',
        notes: marketTracker.notes || '',
        source: marketTracker.source || 'manual',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/market-trackers/${marketTracker.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/market-trackers/${marketTracker.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Market Tracker
                    </h2>
                </div>
            }
        >
            <Head title="Edit Market Tracker" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Market Tracker Information</CardTitle>
                    <CardDescription>
                        Update the market tracker details
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="product_name">Product Name *</Label>
                                <Input
                                    id="product_name"
                                    value={data.product_name}
                                    onChange={(e) => setData('product_name', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="product_type">Product Type *</Label>
                                <Select
                                    value={data.product_type}
                                    onValueChange={(value) => setData('product_type', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="crop">Crop</SelectItem>
                                        <SelectItem value="livestock">Livestock</SelectItem>
                                        <SelectItem value="dairy">Dairy</SelectItem>
                                        <SelectItem value="poultry">Poultry</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="tracking_date">Tracking Date *</Label>
                                <Input
                                    id="tracking_date"
                                    type="date"
                                    value={data.tracking_date}
                                    onChange={(e) => setData('tracking_date', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="market_price">Market Price *</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="market_price"
                                        type="number"
                                        step="0.01"
                                        value={data.market_price}
                                        onChange={(e) => setData('market_price', e.target.value)}
                                        required
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.currency}
                                        onValueChange={(value) => setData('currency', value)}
                                    >
                                        <SelectTrigger className="w-24">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="USD">USD</SelectItem>
                                            <SelectItem value="ZAR">ZAR</SelectItem>
                                            <SelectItem value="ZIG">ZIG</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="sales_channel">Sales Channel *</Label>
                                <Select
                                    value={data.sales_channel}
                                    onValueChange={(value) => setData('sales_channel', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="wholesale">Wholesale</SelectItem>
                                        <SelectItem value="retail">Retail</SelectItem>
                                        <SelectItem value="export">Export</SelectItem>
                                        <SelectItem value="local_market">Local Market</SelectItem>
                                        <SelectItem value="online">Online</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="location">Location</Label>
                                <Input
                                    id="location"
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="unit">Unit</Label>
                                <Select
                                    value={data.unit}
                                    onValueChange={(value) => setData('unit', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="kg">kg</SelectItem>
                                        <SelectItem value="tons">tons</SelectItem>
                                        <SelectItem value="lbs">lbs</SelectItem>
                                        <SelectItem value="pieces">pieces</SelectItem>
                                        <SelectItem value="dozen">dozen</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="demand_level">Demand Level (1-10)</Label>
                                <Input
                                    id="demand_level"
                                    type="number"
                                    min="1"
                                    max="10"
                                    step="0.1"
                                    value={data.demand_level}
                                    onChange={(e) => setData('demand_level', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="source">Source</Label>
                                <Select
                                    value={data.source}
                                    onValueChange={(value) => setData('source', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="manual">Manual</SelectItem>
                                        <SelectItem value="api">API</SelectItem>
                                        <SelectItem value="market_research">Market Research</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="competitor_analysis">Competitor Analysis</Label>
                                <textarea
                                    id="competitor_analysis"
                                    value={data.competitor_analysis}
                                    onChange={(e) => setData('competitor_analysis', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                            <Link href={`/market-trackers/${marketTracker.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Market Tracker'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

