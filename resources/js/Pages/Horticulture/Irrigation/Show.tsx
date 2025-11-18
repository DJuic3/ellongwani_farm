import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, MapPin, Droplets, Clock } from 'lucide-react';

interface IrrigationRecord {
    id: number;
    irrigation_date: string;
    irrigation_time: string;
    location: string;
    irrigation_method: string;
    water_amount: number;
    water_unit: string;
    duration_minutes: number;
    irrigation_status: string;
    notes: string;
    crop: { name: string } | null;
    recordedBy: { name: string } | null;
}

interface Props {
    irrigationRecord: IrrigationRecord;
}

export default function Show({ irrigationRecord }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/irrigation">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Irrigation Record - {irrigationRecord.location}
                        </h2>
                    </div>
                    <Link href={`/irrigation/${irrigationRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Irrigation: ${irrigationRecord.location}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Irrigation Record Details</CardTitle>
                    <CardDescription>Irrigation scheduling and water usage</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                Location
                            </p>
                            <p className="text-lg">{irrigationRecord.location}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Irrigation Date
                            </p>
                            <p className="text-lg">{new Date(irrigationRecord.irrigation_date).toLocaleDateString()}</p>
                        </div>
                        {irrigationRecord.irrigation_time && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Clock className="h-4 w-4" />
                                    Irrigation Time
                                </p>
                                <p className="text-lg">{irrigationRecord.irrigation_time}</p>
                            </div>
                        )}
                        {irrigationRecord.crop && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Crop</p>
                                <p className="text-lg">{irrigationRecord.crop.name}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Irrigation Method</p>
                            <p className="text-lg capitalize">
                                {irrigationRecord.irrigation_method.replace('_', ' ')}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Droplets className="h-4 w-4" />
                                Water Amount
                            </p>
                            <p className="text-lg">
                                {irrigationRecord.water_amount} {irrigationRecord.water_unit}
                            </p>
                        </div>
                        {irrigationRecord.duration_minutes && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Duration</p>
                                <p className="text-lg">{irrigationRecord.duration_minutes} minutes</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                irrigationRecord.irrigation_status === 'completed' 
                                    ? 'bg-green-100 text-green-800'
                                    : irrigationRecord.irrigation_status === 'scheduled'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {irrigationRecord.irrigation_status}
                            </span>
                        </div>
                        {irrigationRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{irrigationRecord.notes}</p>
                            </div>
                        )}
                        {irrigationRecord.recordedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Recorded By</p>
                                <p className="text-lg">{irrigationRecord.recordedBy.name}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}
