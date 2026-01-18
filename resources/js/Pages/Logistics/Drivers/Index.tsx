import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, User, Calendar } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Driver {
    id: number;
    driver_number: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    license_number: string;
    license_type: string;
    license_expiry: string;
    status: string;
}

interface Props {
    drivers: PaginatedData<Driver>;
    noFarm?: boolean;
}

export default function Index({ drivers, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this driver?')) {
            router.delete(`/drivers/${id}`);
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
                            Drivers
                        </h2>
                    </div>
                    <Link href="/drivers/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Driver
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Drivers" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view drivers.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Driver Management
                            </CardTitle>
                            <CardDescription>
                                Manage driver profiles and licenses
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Driver Number</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>License Number</TableHead>
                                        <TableHead>License Type</TableHead>
                                        <TableHead>License Expiry</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {drivers.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No drivers found. Add your first driver to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        drivers.data.map((driver) => (
                                            <TableRow key={driver.id}>
                                                <TableCell className="font-medium">{driver.driver_number}</TableCell>
                                                <TableCell>{driver.first_name} {driver.last_name}</TableCell>
                                                <TableCell>{driver.license_number}</TableCell>
                                                <TableCell className="capitalize">{driver.license_type?.replace('_', ' ')}</TableCell>
                                                <TableCell>
                                                    {driver.license_expiry 
                                                        ? new Date(driver.license_expiry).toLocaleDateString()
                                                        : '-'}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        driver.status === 'active' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : driver.status === 'suspended'
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {driver.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/drivers/${driver.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/drivers/${driver.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(driver.id)}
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

