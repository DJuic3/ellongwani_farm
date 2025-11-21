import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { ArrowLeft, Edit, MapPin, Calendar, DollarSign, FileText } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface TravelSubsistence {
    id: number;
    staff_id: number;
    type: string;
    destination?: string;
    purpose: string;
    start_date: string;
    end_date: string;
    number_of_days: number;
    daily_rate?: number;
    total_amount?: number;
    status: string;
    currency: string;
    request_date: string;
    approval_date?: string;
    payment_date?: string;
    notes?: string;
    staff?: Staff;
}

interface Props {
    travelSubsistence: TravelSubsistence;
}

export default function Show({ travelSubsistence }: Props) {
    const formatCurrency = (amount?: number, currency: string = 'USD') => {
        if (amount === undefined || amount === null) return '-';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(amount);
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'pending': 'bg-yellow-100 text-yellow-800',
            'approved': 'bg-green-100 text-green-800',
            'rejected': 'bg-red-100 text-red-800',
            'paid': 'bg-blue-100 text-blue-800',
            'cancelled': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.toUpperCase()}
            </Badge>
        );
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/travel-subsistence">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                Travel/Subsistence Request
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {travelSubsistence.staff
                                    ? `${travelSubsistence.staff.first_name} ${travelSubsistence.staff.last_name}`
                                    : 'Request Details'}
                            </p>
                        </div>
                    </div>
                    <Link href={`/travel-subsistence/${travelSubsistence.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Travel/Subsistence Request" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Total Amount</CardDescription>
                            <CardTitle className="text-2xl">
                                {formatCurrency(travelSubsistence.total_amount, travelSubsistence.currency)}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Number of Days</CardDescription>
                            <CardTitle className="text-2xl">{travelSubsistence.number_of_days}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Daily Rate</CardDescription>
                            <CardTitle className="text-2xl">
                                {formatCurrency(travelSubsistence.daily_rate, travelSubsistence.currency)}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Request Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Request Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employee</p>
                                <p className="text-base font-semibold">
                                    {travelSubsistence.staff
                                        ? `${travelSubsistence.staff.first_name} ${travelSubsistence.staff.last_name} (${travelSubsistence.staff.employee_id})`
                                        : 'N/A'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Type</p>
                                <Badge variant="outline" className="mt-1 capitalize">
                                    {travelSubsistence.type}
                                </Badge>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <div className="mt-1">{getStatusBadge(travelSubsistence.status)}</div>
                            </div>
                            {travelSubsistence.destination && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <MapPin className="h-4 w-4" />
                                            Destination
                                        </p>
                                        <p className="text-base">{travelSubsistence.destination}</p>
                                    </div>
                                </>
                            )}
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground mb-2">Purpose</p>
                                <p className="text-base whitespace-pre-wrap">{travelSubsistence.purpose}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Dates & Financial */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Dates & Financial Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Request Date</p>
                                <p className="text-base">
                                    {new Date(travelSubsistence.request_date).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Travel Period</p>
                                <p className="text-base">
                                    {new Date(travelSubsistence.start_date).toLocaleDateString()} - {' '}
                                    {new Date(travelSubsistence.end_date).toLocaleDateString()}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Duration</p>
                                <p className="text-base">{travelSubsistence.number_of_days} days</p>
                            </div>
                            {travelSubsistence.approval_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Approval Date</p>
                                        <p className="text-base">
                                            {new Date(travelSubsistence.approval_date).toLocaleDateString()}
                                        </p>
                                    </div>
                                </>
                            )}
                            {travelSubsistence.payment_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Payment Date</p>
                                        <p className="text-base">
                                            {new Date(travelSubsistence.payment_date).toLocaleDateString()}
                                        </p>
                                    </div>
                                </>
                            )}
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <DollarSign className="h-4 w-4" />
                                    Total Amount
                                </p>
                                <p className="text-base font-semibold">
                                    {formatCurrency(travelSubsistence.total_amount, travelSubsistence.currency)}
                                </p>
                            </div>
                            {travelSubsistence.notes && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                                        <p className="text-base whitespace-pre-wrap">{travelSubsistence.notes}</p>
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

