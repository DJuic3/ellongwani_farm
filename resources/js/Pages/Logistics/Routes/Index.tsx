import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Route, MapPin } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Route {
    id: number;
    route_number: string;
    name: string;
    origin_address: string;
    destination_address: string;
    distance_km: number;
    estimated_time_minutes: number;
    status: string;
    scheduled_date: string;
    vehicle: {
        id: number;
        name: string;
    };
    driver: {
        id: number;
        first_name: string;
        last_name: string;
    };
}

interface Props {
    routes: PaginatedData<Route>;
    noFarm?: boolean;
}

export default function Index({ routes, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this route?')) {
            router.delete(`/routes/${id}`);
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
                            Routes
                        </h2>
                    </div>
                    <Link href="/routes/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Route
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Routes" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view routes.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Route className="h-5 w-5" />
                                Route Management
                            </CardTitle>
                            <CardDescription>
                                Manage delivery routes and track performance
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Route Number</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Origin</TableHead>
                                        <TableHead>Destination</TableHead>
                                        <TableHead>Distance</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {routes.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No routes found. Create your first route to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        routes.data.map((route) => (
                                            <TableRow key={route.id}>
                                                <TableCell className="font-medium">{route.route_number}</TableCell>
                                                <TableCell>{route.name}</TableCell>
                                                <TableCell className="max-w-xs truncate">{route.origin_address}</TableCell>
                                                <TableCell className="max-w-xs truncate">{route.destination_address}</TableCell>
                                                <TableCell>{route.distance_km ? `${route.distance_km} km` : '-'}</TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        route.status === 'completed' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : route.status === 'active'
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {route.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/routes/${route.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/routes/${route.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(route.id)}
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

