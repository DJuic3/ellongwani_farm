import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Calendar, DollarSign, MapPin, TrendingUp } from 'lucide-react';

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

export default function Show({ marketTracker }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/market-trackers">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Market Tracker - {marketTracker.product_name}
                        </h2>
                    </div>
                    <Link href={`/market-trackers/${marketTracker.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Market Tracker: ${marketTracker.product_name}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Market Tracker Details</CardTitle>
                    <CardDescription>Market price and trend information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Product Name</p>
                            <p className="text-lg font-semibold">{marketTracker.product_name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Product Type</p>
                            <p className="text-lg capitalize">{marketTracker.product_type}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Tracking Date
                            </p>
                            <p className="text-lg">{new Date(marketTracker.tracking_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <DollarSign className="h-4 w-4" />
                                Market Price
                            </p>
                            <p className="text-lg font-semibold">
                                {marketTracker.currency} {marketTracker.market_price.toLocaleString()} / {marketTracker.unit}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Sales Channel</p>
                            <p className="text-lg capitalize">
                                {marketTracker.sales_channel.replace('_', ' ')}
                            </p>
                        </div>
                        {marketTracker.location && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <MapPin className="h-4 w-4" />
                                    Location
                                </p>
                                <p className="text-lg">{marketTracker.location}</p>
                            </div>
                        )}
                        {marketTracker.demand_level && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <TrendingUp className="h-4 w-4" />
                                    Demand Level
                                </p>
                                <p className="text-lg">{marketTracker.demand_level}/10</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Source</p>
                            <p className="text-lg capitalize">{marketTracker.source}</p>
                        </div>
                        {marketTracker.competitor_analysis && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Competitor Analysis</p>
                                <p className="text-lg">{marketTracker.competitor_analysis}</p>
                            </div>
                        )}
                        {marketTracker.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{marketTracker.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

