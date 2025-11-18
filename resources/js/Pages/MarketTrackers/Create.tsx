import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        product_name: '',
        product_type: 'crop',
        tracking_date: new Date().toISOString().split('T')[0],
        market_price: '',
        currency: 'USD',
        sales_channel: 'wholesale',
        location: '',
        unit: 'kg',
        demand_level: '',
        competitor_analysis: '',
        notes: '',
        source: 'manual',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/market-trackers');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/market-trackers">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Monitoring & Analytics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add Market Tracker
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Market Tracker" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Market Tracker Information</CardTitle>
                    <CardDescription>
                        Track market prices and trends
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
                                    placeholder="Product name"
                                    required
                                />
                                {errors.product_name && (
                                    <p className="text-sm text-red-600">{errors.product_name}</p>
                                )}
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
                                {errors.tracking_date && (
                                    <p className="text-sm text-red-600">{errors.tracking_date}</p>
                                )}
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
                                        placeholder="0.00"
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
                                {errors.market_price && (
                                    <p className="text-sm text-red-600">{errors.market_price}</p>
                                )}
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
                                    placeholder="Market location"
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
                                    placeholder="1-10"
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
                                    placeholder="Competitor analysis..."
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Additional notes..."
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href="/market-trackers">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Market Tracker'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

