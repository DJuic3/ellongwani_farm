import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { ArrowLeft, Edit, Package, User, Calendar, AlertCircle } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface User {
    id: number;
    name: string;
}

interface EmployeeAsset {
    id: number;
    staff_id: number;
    asset_name: string;
    description?: string;
    serial_number?: string;
    asset_type?: string;
    assignment_date: string;
    return_date?: string;
    condition: string;
    status: string;
    notes?: string;
    staff?: Staff;
    assignedBy?: User;
    returnedTo?: User;
}

interface Props {
    asset: EmployeeAsset;
}

export default function Show({ asset }: Props) {
    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'assigned': 'bg-blue-100 text-blue-800',
            'returned': 'bg-green-100 text-green-800',
            'lost': 'bg-red-100 text-red-800',
            'damaged': 'bg-orange-100 text-orange-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.toUpperCase()}
            </Badge>
        );
    };

    const getConditionBadge = (condition: string) => {
        const variants: Record<string, string> = {
            'excellent': 'bg-green-100 text-green-800',
            'good': 'bg-blue-100 text-blue-800',
            'fair': 'bg-yellow-100 text-yellow-800',
            'poor': 'bg-orange-100 text-orange-800',
            'damaged': 'bg-red-100 text-red-800',
        };
        return (
            <Badge className={variants[condition] || 'bg-gray-100 text-gray-800'}>
                {condition.toUpperCase()}
            </Badge>
        );
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/employee-assets">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                {asset.asset_name}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Asset Assignment Details
                            </p>
                        </div>
                    </div>
                    <Link href={`/employee-assets/${asset.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Asset: ${asset.asset_name}`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Asset Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Package className="h-5 w-5" />
                                Asset Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Asset Name</p>
                                <p className="text-base font-semibold">{asset.asset_name}</p>
                            </div>
                            {asset.description && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Description</p>
                                        <p className="text-base">{asset.description}</p>
                                    </div>
                                </>
                            )}
                            {asset.serial_number && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Serial Number</p>
                                        <p className="text-base">{asset.serial_number}</p>
                                    </div>
                                </>
                            )}
                            {asset.asset_type && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Asset Type</p>
                                        <p className="text-base capitalize">{asset.asset_type}</p>
                                    </div>
                                </>
                            )}
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Condition</p>
                                <div className="mt-1">{getConditionBadge(asset.condition)}</div>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <div className="mt-1">{getStatusBadge(asset.status)}</div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Assignment Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Assignment Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Assigned To</p>
                                <p className="text-base font-semibold">
                                    {asset.staff
                                        ? `${asset.staff.first_name} ${asset.staff.last_name} (${asset.staff.employee_id})`
                                        : 'N/A'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Assignment Date
                                </p>
                                <p className="text-base">
                                    {new Date(asset.assignment_date).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            {asset.return_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Return Date</p>
                                        <p className="text-base">
                                            {new Date(asset.return_date).toLocaleDateString('en-US', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </>
                            )}
                            {asset.assignedBy && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Assigned By</p>
                                        <p className="text-base">{asset.assignedBy.name}</p>
                                    </div>
                                </>
                            )}
                            {asset.returnedTo && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Returned To</p>
                                        <p className="text-base">{asset.returnedTo.name}</p>
                                    </div>
                                </>
                            )}
                            {asset.notes && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                                        <p className="text-base whitespace-pre-wrap">{asset.notes}</p>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

