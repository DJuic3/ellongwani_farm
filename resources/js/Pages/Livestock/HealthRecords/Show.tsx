import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, DollarSign } from 'lucide-react';

interface HealthRecord {
    id: number;
    record_date: string;
    health_status: string;
    condition: string;
    symptoms: string;
    diagnosis: string;
    treatment: string;
    medication: string;
    medication_dosage: number;
    medication_unit: string;
    treatment_start_date: string;
    treatment_end_date: string;
    cost: number;
    cost_currency: string;
    notes: string;
    animal: { animal_id: string; name: string };
    veterinarian: { name: string } | null;
}

interface Props {
    healthRecord: HealthRecord;
}

export default function Show({ healthRecord }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/health-records">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Health Record - {healthRecord.animal?.name || healthRecord.animal?.animal_id}
                        </h2>
                    </div>
                    <Link href={`/health-records/${healthRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Health Record: ${healthRecord.animal?.animal_id}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Health Record Details</CardTitle>
                    <CardDescription>Animal health and medical information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Animal</p>
                            <p className="text-lg font-semibold">
                                {healthRecord.animal?.name || healthRecord.animal?.animal_id}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Record Date
                            </p>
                            <p className="text-lg">{new Date(healthRecord.record_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Health Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                healthRecord.health_status === 'healthy' 
                                    ? 'bg-green-100 text-green-800'
                                    : healthRecord.health_status === 'sick'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-yellow-100 text-yellow-800'
                            }`}>
                                {healthRecord.health_status}
                            </span>
                        </div>
                        {healthRecord.condition && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Condition</p>
                                <p className="text-lg">{healthRecord.condition}</p>
                            </div>
                        )}
                        {healthRecord.symptoms && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Symptoms</p>
                                <p className="text-lg">{healthRecord.symptoms}</p>
                            </div>
                        )}
                        {healthRecord.diagnosis && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Diagnosis</p>
                                <p className="text-lg">{healthRecord.diagnosis}</p>
                            </div>
                        )}
                        {healthRecord.treatment && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Treatment</p>
                                <p className="text-lg">{healthRecord.treatment}</p>
                            </div>
                        )}
                        {healthRecord.medication && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Medication</p>
                                <p className="text-lg">
                                    {healthRecord.medication}
                                    {healthRecord.medication_dosage && ` - ${healthRecord.medication_dosage} ${healthRecord.medication_unit || ''}`}
                                </p>
                            </div>
                        )}
                        {healthRecord.cost && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <DollarSign className="h-4 w-4" />
                                    Cost
                                </p>
                                <p className="text-lg">
                                    {healthRecord.cost_currency} {healthRecord.cost.toLocaleString()}
                                </p>
                            </div>
                        )}
                        {healthRecord.veterinarian && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Veterinarian</p>
                                <p className="text-lg">{healthRecord.veterinarian.name}</p>
                            </div>
                        )}
                        {healthRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{healthRecord.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

