import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Zap, Calendar, Activity } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';

interface ElectricityMeter {
    id: number;
    meter_number: string;
    name: string;
    location: string;
    meter_type: string;
    utility_provider: string;
    account_number: string;
    phase: string;
    voltage: number;
    amperage: number;
    status: string;
    installation_date: string;
    last_calibration_date: string;
    notes: string;
    readings?: Array<any>;
}

interface Props {
    meter: ElectricityMeter;
}

export default function Show({ meter }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/electricity-meters">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {meter.name}
                        </h2>
                    </div>
                    <Link href={`/electricity-meters/${meter.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Electricity Meter: ${meter.name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Meter Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Zap className="h-5 w-5" />
                                Meter Details
                            </CardTitle>
                            <CardDescription>Basic information about the electricity meter</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Meter Number</p>
                                    <p className="text-lg font-semibold">{meter.meter_number}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Name</p>
                                    <p className="text-lg font-semibold">{meter.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Location</p>
                                    <p className="text-lg">{meter.location}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Status</p>
                                    <span className={`inline-block px-2 py-1 text-xs rounded ${
                                        meter.status === 'active' 
                                            ? 'bg-green-100 text-green-800'
                                            : meter.status === 'faulty'
                                            ? 'bg-red-100 text-red-800'
                                            : 'bg-gray-100 text-gray-800'
                                    }`}>
                                        {meter.status}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Meter Type</p>
                                    <p className="text-lg capitalize">{meter.meter_type?.replace('_', ' ')}</p>
                                </div>
                                {meter.utility_provider && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Utility Provider</p>
                                        <p className="text-lg">{meter.utility_provider}</p>
                                    </div>
                                )}
                                {meter.account_number && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Account Number</p>
                                        <p className="text-lg">{meter.account_number}</p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Phase</p>
                                    <p className="text-lg capitalize">{meter.phase}</p>
                                </div>
                                {meter.voltage && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Voltage</p>
                                        <p className="text-lg">{meter.voltage}V</p>
                                    </div>
                                )}
                                {meter.amperage && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Amperage</p>
                                        <p className="text-lg">{meter.amperage}A</p>
                                    </div>
                                )}
                                {meter.installation_date && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Installation Date
                                        </p>
                                        <p className="text-lg">{new Date(meter.installation_date).toLocaleDateString()}</p>
                                    </div>
                                )}
                                {meter.last_calibration_date && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Last Calibration</p>
                                        <p className="text-lg">{new Date(meter.last_calibration_date).toLocaleDateString()}</p>
                                    </div>
                                )}
                                {meter.notes && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                        <p className="text-lg">{meter.notes}</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Readings */}
                    {meter.readings && meter.readings.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-5 w-5" />
                                    Recent Readings
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Reading Date</TableHead>
                                            <TableHead>Meter Reading</TableHead>
                                            <TableHead>Units Consumed</TableHead>
                                            <TableHead>Total Bill</TableHead>
                                            <TableHead>Payment Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {meter.readings.slice(0, 10).map((reading: any) => (
                                            <TableRow key={reading.id}>
                                                <TableCell>
                                                    {new Date(reading.reading_date).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>{reading.meter_reading?.toLocaleString() || 0} kWh</TableCell>
                                                <TableCell>{reading.units_consumed?.toLocaleString() || 0} kWh</TableCell>
                                                <TableCell className="font-semibold">
                                                    ${reading.total_bill?.toFixed(2) || '0.00'}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        reading.payment_status === 'paid' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : reading.payment_status === 'overdue'
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-amber-100 text-amber-800'
                                                    }`}>
                                                        {reading.payment_status}
                                                    </span>
                                                </TableCell>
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

