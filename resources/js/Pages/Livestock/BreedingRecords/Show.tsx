import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Calendar } from 'lucide-react';

interface BreedingRecord {
    id: number;
    breeding_date: string;
    breeding_method: string;
    expected_due_date: string;
    actual_due_date: string;
    pregnancy_status: string;
    pregnancy_check_date: string;
    offspring_count: number;
    notes: string;
    female_animal: { animal_id: string; name: string };
    male_animal: { animal_id: string; name: string } | null;
    recordedBy: { name: string } | null;
}

interface Props {
    breedingRecord: BreedingRecord;
}

export default function Show({ breedingRecord }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/breeding-records">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Breeding Record
                        </h2>
                    </div>
                    <Link href={`/breeding-records/${breedingRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Breeding Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Breeding Record Details</CardTitle>
                    <CardDescription>Breeding and reproduction information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Breeding Date
                            </p>
                            <p className="text-lg">{new Date(breedingRecord.breeding_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Breeding Method</p>
                            <p className="text-lg capitalize">
                                {breedingRecord.breeding_method.replace('_', ' ')}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Female Animal</p>
                            <p className="text-lg">
                                {breedingRecord.female_animal?.name || breedingRecord.female_animal?.animal_id}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Male Animal</p>
                            <p className="text-lg">
                                {breedingRecord.male_animal 
                                    ? (breedingRecord.male_animal.name || breedingRecord.male_animal.animal_id)
                                    : '-'}
                            </p>
                        </div>
                        {breedingRecord.expected_due_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Expected Due Date</p>
                                <p className="text-lg">{new Date(breedingRecord.expected_due_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {breedingRecord.actual_due_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Actual Due Date</p>
                                <p className="text-lg">{new Date(breedingRecord.actual_due_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {breedingRecord.pregnancy_status && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Pregnancy Status</p>
                                <span className={`inline-block px-2 py-1 text-xs rounded ${
                                    breedingRecord.pregnancy_status === 'pregnant' 
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-gray-100 text-gray-800'
                                }`}>
                                    {breedingRecord.pregnancy_status}
                                </span>
                            </div>
                        )}
                        {breedingRecord.offspring_count > 0 && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Offspring Count</p>
                                <p className="text-lg">{breedingRecord.offspring_count}</p>
                            </div>
                        )}
                        {breedingRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{breedingRecord.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

