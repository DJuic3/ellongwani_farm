import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, Scale } from 'lucide-react';

interface WeightRecord {
    id: number;
    weighing_date: string;
    weighing_time: string;
    weight: number;
    unit: string;
    weighing_purpose: string;
    notes: string;
    animal: { animal_id: string; name: string };
    recordedBy: { name: string } | null;
}

interface Props {
    weightRecord: WeightRecord;
}

export default function Show({ weightRecord }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/weight-records">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Weight Record
                        </h2>
                    </div>
                    <Link href={`/weight-records/${weightRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Weight Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Weight Record Details</CardTitle>
                    <CardDescription>Animal weight and growth information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Animal</p>
                            <p className="text-lg">
                                {weightRecord.animal?.name || weightRecord.animal?.animal_id}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Weighing Date
                            </p>
                            <p className="text-lg">{new Date(weightRecord.weighing_date).toLocaleDateString()}</p>
                        </div>
                        {weightRecord.weighing_time && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Weighing Time</p>
                                <p className="text-lg">{weightRecord.weighing_time}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Scale className="h-4 w-4" />
                                Weight
                            </p>
                            <p className="text-lg">
                                {weightRecord.weight} {weightRecord.unit}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Purpose</p>
                            <p className="text-lg capitalize">
                                {weightRecord.weighing_purpose.replace('_', ' ')}
                            </p>
                        </div>
                        {weightRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{weightRecord.notes}</p>
                            </div>
                        )}
                        {weightRecord.recordedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Recorded By</p>
                                <p className="text-lg">{weightRecord.recordedBy.name}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

