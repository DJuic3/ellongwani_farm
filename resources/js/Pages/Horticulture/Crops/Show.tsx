import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, MapPin, Activity } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';

interface Crop {
    id: number;
    name: string;
    variety: string;
    location: string;
    area: number;
    area_unit: string;
    status: string;
    planting_date?: string;
    plant_population?: number;
    notes: string;
    plantings?: Array<any>;
    soil_health_records?: Array<any>;
    irrigation_records?: Array<any>;
    pest_disease_records?: Array<any>;
    yield_records?: Array<any>;
}

interface Props {
    crop: Crop;
}

export default function Show({ crop }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/crops">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {crop.name}
                        </h2>
                    </div>
                    <Link href={`/crops/${crop.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Crop: ${crop.name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Crop Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Crop Details</CardTitle>
                            <CardDescription>Basic information about the crop</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Name</p>
                                    <p className="text-lg font-semibold">{crop.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Variety</p>
                                    <p className="text-lg">{crop.variety || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Status</p>
                                    <span className={`inline-block px-2 py-1 text-xs rounded ${
                                        crop.status === 'growing' 
                                            ? 'bg-green-100 text-green-800'
                                            : crop.status === 'harvested'
                                            ? 'bg-blue-100 text-blue-800'
                                            : 'bg-gray-100 text-gray-800'
                                    }`}>
                                        {crop.status}
                                    </span>
                                </div>
                                {crop.area && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Area</p>
                                        <p className="text-lg">{crop.area} {crop.area_unit}</p>
                                    </div>
                                )}
                                {crop.planting_date && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Planting Date
                                        </p>
                                        <p className="text-lg">{new Date(crop.planting_date).toLocaleDateString()}</p>
                                    </div>
                                )}
                                {crop.plant_population && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Plant Population</p>
                                        <p className="text-lg">{crop.plant_population.toLocaleString()} plants</p>
                                    </div>
                                )}
                                {crop.location && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <MapPin className="h-4 w-4" />
                                            Location
                                        </p>
                                        <p className="text-lg">{crop.location}</p>
                                    </div>
                                )}
                                {crop.notes && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                        <p className="text-lg">{crop.notes}</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Records */}
                    {crop.irrigation_records && crop.irrigation_records.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-5 w-5" />
                                    Recent Irrigation Records
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Method</TableHead>
                                            <TableHead>Water Amount</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {crop.irrigation_records.slice(0, 5).map((record: any) => (
                                            <TableRow key={record.id}>
                                                <TableCell>{new Date(record.irrigation_date).toLocaleDateString()}</TableCell>
                                                <TableCell className="capitalize">{record.irrigation_method}</TableCell>
                                                <TableCell>{record.water_amount} {record.water_unit}</TableCell>
                                                <TableCell className="capitalize">{record.irrigation_status}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {crop.yield_records && crop.yield_records.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Yield Records</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Harvest Date</TableHead>
                                            <TableHead>Yield Quantity</TableHead>
                                            <TableHead>Area Harvested</TableHead>
                                            <TableHead>Quality</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {crop.yield_records.slice(0, 5).map((record: any) => (
                                            <TableRow key={record.id}>
                                                <TableCell>{new Date(record.harvest_date).toLocaleDateString()}</TableCell>
                                                <TableCell>{record.yield_quantity} {record.yield_unit}</TableCell>
                                                <TableCell>{record.area_harvested ? `${record.area_harvested} ${record.area_unit}` : '-'}</TableCell>
                                                <TableCell className="capitalize">{record.quality_grade || '-'}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

