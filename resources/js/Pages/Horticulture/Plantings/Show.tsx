import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar } from 'lucide-react';

interface Planting {
    id: number;
    planting_date: string;
    expected_harvest_date: string;
    actual_harvest_date: string;
    seed_quantity: number;
    seed_unit: string;
    seed_variety: string;
    planting_method: string;
    spacing: number;
    spacing_unit: string;
    notes: string;
    crop: { name: string; variety: string };
    plantedBy: { name: string } | null;
}

interface Props {
    planting: Planting;
}

export default function Show({ planting }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/plantings">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Planting Record - {planting.crop?.name}
                        </h2>
                    </div>
                    <Link href={`/plantings/${planting.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Planting: ${planting.crop?.name}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Planting Record Details</CardTitle>
                    <CardDescription>Crop planting and harvest information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Crop</p>
                            <p className="text-lg">{planting.crop?.name} {planting.crop?.variety && `(${planting.crop.variety})`}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Planting Date
                            </p>
                            <p className="text-lg">{new Date(planting.planting_date).toLocaleDateString()}</p>
                        </div>
                        {planting.expected_harvest_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Expected Harvest Date</p>
                                <p className="text-lg">{new Date(planting.expected_harvest_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {planting.actual_harvest_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Actual Harvest Date</p>
                                <p className="text-lg">{new Date(planting.actual_harvest_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {planting.seed_quantity && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Seed Quantity</p>
                                <p className="text-lg">
                                    {planting.seed_quantity} {planting.seed_unit}
                                </p>
                            </div>
                        )}
                        {planting.seed_variety && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Seed Variety</p>
                                <p className="text-lg">{planting.seed_variety}</p>
                            </div>
                        )}
                        {planting.planting_method && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Planting Method</p>
                                <p className="text-lg">{planting.planting_method}</p>
                            </div>
                        )}
                        {planting.spacing && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Row Spacing</p>
                                <p className="text-lg">
                                    {planting.spacing} {planting.spacing_unit}
                                </p>
                            </div>
                        )}
                        {planting.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{planting.notes}</p>
                            </div>
                        )}
                        {planting.plantedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Planted By</p>
                                <p className="text-lg">{planting.plantedBy.name}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}
