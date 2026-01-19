import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Droplet, DollarSign } from 'lucide-react';
import { PaginatedData } from '@/types';

interface FuelRecord {
    id: number;
    refuel_date: string;
    fuel_station: string;
    quantity: number;
    unit: string;
    price_per_unit: number;
    total_cost: number;
    currency: string;
    odometer_reading: number;
    vehicle: {
        id: number;
        name: string;
        vehicle_number: string;
    };
}

interface Props {
    fuelRecords: PaginatedData<FuelRecord>;
    noFarm?: boolean;
}

export default function Index({ fuelRecords, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this fuel record?')) {
            router.delete(`/fuel-records/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Logistics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Fuel Records
                        </h2>
                    </div>
                    <Button 
                        type="button"
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            router.visit('/fuel-records/create');
                        }}
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Fuel Record
                    </Button>
                </div>
            }
        >
            <Head title="Fuel Records" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view fuel records.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Droplet className="h-5 w-5" />
                                Fuel Consumption Records
                            </CardTitle>
                            <CardDescription>
                                Track fuel consumption and costs
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Vehicle</TableHead>
                                        <TableHead>Fuel Station</TableHead>
                                        <TableHead>Quantity</TableHead>
                                        <TableHead>Price/Unit</TableHead>
                                        <TableHead>Total Cost</TableHead>
                                        <TableHead>Odometer</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {fuelRecords.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                                No fuel records found. Add your first record to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        fuelRecords.data.map((record) => (
                                            <TableRow key={record.id}>
                                                <TableCell>
                                                    {new Date(record.refuel_date).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>{record.vehicle?.name || '-'}</TableCell>
                                                <TableCell>{record.fuel_station || '-'}</TableCell>
                                                <TableCell>{record.quantity} {record.unit}</TableCell>
                                                <TableCell>{record.price_per_unit} {record.currency}</TableCell>
                                                <TableCell className="font-semibold">
                                                    {record.total_cost} {record.currency}
                                                </TableCell>
                                                <TableCell>{record.odometer_reading?.toLocaleString() || 0} km</TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Button 
                                                            type="button"
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                router.visit(`/fuel-records/${record.id}`);
                                                            }}
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button 
                                                            type="button"
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                router.visit(`/fuel-records/${record.id}/edit`);
                                                            }}
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button 
                                                            type="button"
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                handleDelete(record.id);
                                                            }}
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
                        </CardContent>
                    </Card>
                </div>
            )}
        </AuthenticatedLayout>
    );
}

