import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Calendar, MapPin, AlertTriangle } from 'lucide-react';

interface PestDiseaseRecord {
    id: number;
    record_date: string;
    location: string;
    type: string;
    name: string;
    severity: string;
    affected_area: number;
    area_unit: string;
    symptoms: string;
    treatment: string;
    pesticide_used: string;
    pesticide_quantity: number;
    pesticide_unit: string;
    treatment_date: string;
    status: string;
    notes: string;
    crop: { name: string } | null;
    recordedBy: { name: string } | null;
}

interface Props {
    pestDiseaseRecord: PestDiseaseRecord;
}

export default function Show({ pestDiseaseRecord }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/pest-disease">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Pest/Disease Record - {pestDiseaseRecord.name}
                        </h2>
                    </div>
                    <Link href={`/pest-disease/${pestDiseaseRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Pest/Disease: ${pestDiseaseRecord.name}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Pest/Disease Record Details</CardTitle>
                    <CardDescription>Pest and disease monitoring information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                Location
                            </p>
                            <p className="text-lg">{pestDiseaseRecord.location}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Record Date
                            </p>
                            <p className="text-lg">{new Date(pestDiseaseRecord.record_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Type</p>
                            <p className="text-lg capitalize">{pestDiseaseRecord.type}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Name</p>
                            <p className="text-lg">{pestDiseaseRecord.name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4" />
                                Severity
                            </p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                pestDiseaseRecord.severity === 'critical' 
                                    ? 'bg-red-100 text-red-800'
                                    : pestDiseaseRecord.severity === 'high'
                                    ? 'bg-orange-100 text-orange-800'
                                    : pestDiseaseRecord.severity === 'medium'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-green-100 text-green-800'
                            }`}>
                                {pestDiseaseRecord.severity}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                pestDiseaseRecord.status === 'resolved' 
                                    ? 'bg-green-100 text-green-800'
                                    : pestDiseaseRecord.status === 'treated'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {pestDiseaseRecord.status}
                            </span>
                        </div>
                        {pestDiseaseRecord.crop && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Crop</p>
                                <p className="text-lg">{pestDiseaseRecord.crop.name}</p>
                            </div>
                        )}
                        {pestDiseaseRecord.affected_area && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Affected Area</p>
                                <p className="text-lg">
                                    {pestDiseaseRecord.affected_area} {pestDiseaseRecord.area_unit}
                                </p>
                            </div>
                        )}
                        {pestDiseaseRecord.symptoms && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Symptoms</p>
                                <p className="text-lg">{pestDiseaseRecord.symptoms}</p>
                            </div>
                        )}
                        {pestDiseaseRecord.treatment && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Treatment</p>
                                <p className="text-lg">{pestDiseaseRecord.treatment}</p>
                            </div>
                        )}
                        {pestDiseaseRecord.pesticide_used && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Pesticide Used</p>
                                <p className="text-lg">
                                    {pestDiseaseRecord.pesticide_used}
                                    {pestDiseaseRecord.pesticide_quantity && ` - ${pestDiseaseRecord.pesticide_quantity} ${pestDiseaseRecord.pesticide_unit || ''}`}
                                </p>
                            </div>
                        )}
                        {pestDiseaseRecord.treatment_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Treatment Date</p>
                                <p className="text-lg">{new Date(pestDiseaseRecord.treatment_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {pestDiseaseRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{pestDiseaseRecord.notes}</p>
                            </div>
                        )}
                        {pestDiseaseRecord.recordedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Recorded By</p>
                                <p className="text-lg">{pestDiseaseRecord.recordedBy.name}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}
