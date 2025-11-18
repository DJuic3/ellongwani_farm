import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, DollarSign, Package } from 'lucide-react';

interface YieldRecord {
    id: number;
    harvest_date: string;
    yield_quantity: number;
    yield_unit: string;
    area_harvested: number;
    area_unit: string;
    yield_per_area: number;
    quality_grade: string;
    market_price: number;
    currency: string;
    storage_location: string;
    notes: string;
    crop: { name: string };
    planting: { planting_date: string } | null;
    harvestedBy: { name: string } | null;
}

interface Props {
    yieldRecord: YieldRecord;
}

export default function Show({ yieldRecord }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/yield-records">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Yield Record - {yieldRecord.crop?.name}
                        </h2>
                    </div>
                    <Link href={`/yield-records/${yieldRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Yield: ${yieldRecord.crop?.name}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Yield Record Details</CardTitle>
                    <CardDescription>Crop yield and harvest information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Crop</p>
                            <p className="text-lg">{yieldRecord.crop?.name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Harvest Date
                            </p>
                            <p className="text-lg">{new Date(yieldRecord.harvest_date).toLocaleDateString()}</p>
                        </div>
                        {yieldRecord.planting && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Planting Date</p>
                                <p className="text-lg">{new Date(yieldRecord.planting.planting_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Package className="h-4 w-4" />
                                Yield Quantity
                            </p>
                            <p className="text-lg">
                                {yieldRecord.yield_quantity} {yieldRecord.yield_unit}
                            </p>
                        </div>
                        {yieldRecord.area_harvested && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Area Harvested</p>
                                <p className="text-lg">
                                    {yieldRecord.area_harvested} {yieldRecord.area_unit}
                                </p>
                            </div>
                        )}
                        {yieldRecord.yield_per_area && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Yield per Area</p>
                                <p className="text-lg">
                                    {Number(yieldRecord.yield_per_area).toFixed(2)} {yieldRecord.yield_unit}/{yieldRecord.area_unit}
                                </p>
                            </div>
                        )}
                        {yieldRecord.quality_grade && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Quality Grade</p>
                                <span className={`inline-block px-2 py-1 text-xs rounded ${
                                    yieldRecord.quality_grade === 'excellent' 
                                        ? 'bg-green-100 text-green-800'
                                        : yieldRecord.quality_grade === 'good'
                                        ? 'bg-blue-100 text-blue-800'
                                        : 'bg-gray-100 text-gray-800'
                                }`}>
                                    {yieldRecord.quality_grade}
                                </span>
                            </div>
                        )}
                        {yieldRecord.market_price && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <DollarSign className="h-4 w-4" />
                                    Market Price
                                </p>
                                <p className="text-lg">
                                    {yieldRecord.currency} {Number(yieldRecord.market_price).toLocaleString()}
                                </p>
                            </div>
                        )}
                        {yieldRecord.storage_location && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Storage Location</p>
                                <p className="text-lg">{yieldRecord.storage_location}</p>
                            </div>
                        )}
                        {yieldRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{yieldRecord.notes}</p>
                            </div>
                        )}
                        {yieldRecord.harvestedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Harvested By</p>
                                <p className="text-lg">{yieldRecord.harvestedBy.name}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

