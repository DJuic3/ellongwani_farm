import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Zap, Calendar, DollarSign } from 'lucide-react';

interface ElectricityReading {
    id: number;
    reading_date: string;
    meter_reading: number;
    previous_reading: number;
    units_consumed: number;
    cost_per_unit: number;
    total_cost: number;
    fixed_charges: number;
    tax_amount: number;
    total_bill: number;
    currency: string;
    bill_number: string;
    bill_date: string;
    due_date: string;
    payment_status: string;
    notes: string;
    electricity_meter: {
        id: number;
        meter_number: string;
        name: string;
    };
    recorded_by: {
        id: number;
        name: string;
    };
}

interface Props {
    reading: ElectricityReading;
}

export default function Show({ reading }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/electricity-readings">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Electricity Reading - {new Date(reading.reading_date).toLocaleDateString()}
                        </h2>
                    </div>
                    <Link href={`/electricity-readings/${reading.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Electricity Reading: ${reading.reading_date}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Reading Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Zap className="h-5 w-5" />
                                Reading Details
                            </CardTitle>
                            <CardDescription>Electricity consumption and billing information</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        Reading Date
                                    </p>
                                    <p className="text-lg font-semibold">
                                        {new Date(reading.reading_date).toLocaleDateString()}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Meter</p>
                                    <p className="text-lg font-semibold">
                                        {reading.electricity_meter?.meter_number} - {reading.electricity_meter?.name}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Meter Reading</p>
                                    <p className="text-lg">{reading.meter_reading?.toLocaleString() || 0} kWh</p>
                                </div>
                                {reading.previous_reading && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Previous Reading</p>
                                        <p className="text-lg">{reading.previous_reading?.toLocaleString() || 0} kWh</p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Units Consumed</p>
                                    <p className="text-lg font-semibold text-green-600">
                                        {reading.units_consumed?.toLocaleString() || 0} kWh
                                    </p>
                                </div>
                                {reading.cost_per_unit && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Cost Per Unit</p>
                                        <p className="text-lg">{reading.cost_per_unit} {reading.currency}/kWh</p>
                                    </div>
                                )}
                                {reading.total_cost && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Total Cost</p>
                                        <p className="text-lg">{reading.total_cost?.toFixed(2)} {reading.currency}</p>
                                    </div>
                                )}
                                {reading.fixed_charges > 0 && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Fixed Charges</p>
                                        <p className="text-lg">{reading.fixed_charges?.toFixed(2)} {reading.currency}</p>
                                    </div>
                                )}
                                {reading.tax_amount > 0 && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Tax Amount</p>
                                        <p className="text-lg">{reading.tax_amount?.toFixed(2)} {reading.currency}</p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <DollarSign className="h-4 w-4" />
                                        Total Bill
                                    </p>
                                    <p className="text-2xl font-bold text-primary">
                                        {reading.total_bill?.toFixed(2) || '0.00'} {reading.currency}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Payment Status</p>
                                    <span className={`inline-block px-2 py-1 text-xs rounded ${
                                        reading.payment_status === 'paid' 
                                            ? 'bg-green-100 text-green-800'
                                            : reading.payment_status === 'overdue'
                                            ? 'bg-red-100 text-red-800'
                                            : 'bg-amber-100 text-amber-800'
                                    }`}>
                                        {reading.payment_status}
                                    </span>
                                </div>
                                {reading.bill_number && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Bill Number</p>
                                        <p className="text-lg">{reading.bill_number}</p>
                                    </div>
                                )}
                                {reading.bill_date && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Bill Date</p>
                                        <p className="text-lg">{new Date(reading.bill_date).toLocaleDateString()}</p>
                                    </div>
                                )}
                                {reading.due_date && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Due Date</p>
                                        <p className="text-lg">{new Date(reading.due_date).toLocaleDateString()}</p>
                                    </div>
                                )}
                                {reading.recorded_by && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Recorded By</p>
                                        <p className="text-lg">{reading.recorded_by?.name}</p>
                                    </div>
                                )}
                                {reading.notes && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                        <p className="text-lg">{reading.notes}</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

