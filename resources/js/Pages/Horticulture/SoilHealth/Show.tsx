import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, MapPin } from 'lucide-react';

interface SoilRecord {
    id: number;
    location: string;
    record_date: string;
    ph_level: number;
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    organic_matter: number;
    moisture_content: number;
    fertilizer_applied: string;
    fertilizer_quantity: number;
    fertilizer_unit: string;
    fertilizer_date: string;
    notes: string;
    crop: { name: string } | null;
    recordedBy: { name: string } | null;
}

interface Props {
    soilRecord: SoilRecord;
}

export default function Show({ soilRecord }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/soil-health">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Soil Health Record - {soilRecord.location}
                        </h2>
                    </div>
                    <Link href={`/soil-health/${soilRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Soil Health: ${soilRecord.location}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Soil Health Record Details</CardTitle>
                    <CardDescription>Soil health and nutrient analysis</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                Location
                            </p>
                            <p className="text-lg">{soilRecord.location}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Record Date
                            </p>
                            <p className="text-lg">{new Date(soilRecord.record_date).toLocaleDateString()}</p>
                        </div>
                        {soilRecord.crop && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Crop</p>
                                <p className="text-lg">{soilRecord.crop.name}</p>
                            </div>
                        )}
                        {soilRecord.ph_level && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">pH Level</p>
                                <p className="text-lg">{soilRecord.ph_level}</p>
                            </div>
                        )}
                        {soilRecord.nitrogen && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Nitrogen (ppm)</p>
                                <p className="text-lg">{soilRecord.nitrogen}</p>
                            </div>
                        )}
                        {soilRecord.phosphorus && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Phosphorus (ppm)</p>
                                <p className="text-lg">{soilRecord.phosphorus}</p>
                            </div>
                        )}
                        {soilRecord.potassium && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Potassium (ppm)</p>
                                <p className="text-lg">{soilRecord.potassium}</p>
                            </div>
                        )}
                        {soilRecord.organic_matter && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Organic Matter (%)</p>
                                <p className="text-lg">{soilRecord.organic_matter}%</p>
                            </div>
                        )}
                        {soilRecord.moisture_content && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Moisture Content (%)</p>
                                <p className="text-lg">{soilRecord.moisture_content}%</p>
                            </div>
                        )}
                        {soilRecord.fertilizer_applied && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Fertilizer Applied</p>
                                <p className="text-lg">
                                    {soilRecord.fertilizer_applied}
                                    {soilRecord.fertilizer_quantity && ` - ${soilRecord.fertilizer_quantity} ${soilRecord.fertilizer_unit || ''}`}
                                    {soilRecord.fertilizer_date && ` on ${new Date(soilRecord.fertilizer_date).toLocaleDateString()}`}
                                </p>
                            </div>
                        )}
                        {soilRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{soilRecord.notes}</p>
                            </div>
                        )}
                        {soilRecord.recordedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Recorded By</p>
                                <p className="text-lg">{soilRecord.recordedBy.name}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}
