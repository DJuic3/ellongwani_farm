import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface MarketTracker {
    id: number;
    product_name: string;
    product_type: string;
    tracking_date: string;
    market_price: number;
    currency: string;
    sales_channel: string;
    location: string;
    demand_level: number;
}

interface Props {
    marketTrackers?: PaginatedData<MarketTracker>;
    noFarm?: boolean;
}

export default function Index({ marketTrackers, noFarm }: Props) {
    // Provide default empty paginated data if marketTrackers is undefined
    const marketData = marketTrackers || { data: [], links: [], from: 0, to: 0, total: 0 };
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this market tracker?')) {
            router.delete(`/market-trackers/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Market Trackers
                    </h2>
                    <Link href="/market-trackers/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Market Tracker
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Market Trackers" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view market trackers.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Market Trackers</CardTitle>
                        <CardDescription>
                            Track market prices and trends
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Channel</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {marketData.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No market trackers found. Create your first tracker to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    marketData.data.map((tracker) => (
                                        <TableRow key={tracker.id}>
                                            <TableCell className="font-medium">{tracker.product_name}</TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">{tracker.product_type}</span>
                                            </TableCell>
                                            <TableCell>{new Date(tracker.tracking_date).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                {tracker.currency} {tracker.market_price.toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">
                                                    {tracker.sales_channel.replace('_', ' ')}
                                                </span>
                                            </TableCell>
                                            <TableCell>{tracker.location || '-'}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/market-trackers/${tracker.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/market-trackers/${tracker.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => handleDelete(tracker.id)}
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

                        {marketData.links && marketData.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {marketData.from} to {marketData.to} of {marketData.total} records
                                </div>
                                <div className="flex gap-2">
                                    {marketData.links.map((link, index) => (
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
            )}
        </AuthenticatedLayout>
    );
}

