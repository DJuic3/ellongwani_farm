import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar } from 'lucide-react';

interface ProductionRecord {
    id: number;
    record_date: string;
    production_type: string;
    quantity: number;
    unit: string;
    total_eggs_collected?: number | null;
    breakages?: number | null;
    production?: number | null;
    laying_percentage?: number | null;
    signed_by?: string | null;
    opening_stock?: number | null;
    mortality?: number | null;
    closing_balance?: number | null;
    remarks?: string | null;
    quality_grade: string;
    notes: string;
    animal: { animal_id: string; name: string };
    recordedBy: { name: string } | null;
}

interface Props {
    productionRecord: ProductionRecord;
}

export default function Show({ productionRecord }: Props) {
    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/production-records">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Production Record
                        </h2>
                    </div>
                    <Link href={`/production-records/${productionRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Production Record" />
            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Production Record Details</CardTitle>
                        <CardDescription>Production tracking information</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {productionRecord.production_type === 'eggs' && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                                <div className="rounded-md border p-3">
                                    <p className="text-xs text-muted-foreground">Opening Stock</p>
                                    <p className="text-xl font-semibold">{productionRecord.opening_stock ?? '-'}</p>
                                </div>
                                <div className="rounded-md border p-3">
                                    <p className="text-xs text-muted-foreground">Mortality</p>
                                    <p className="text-xl font-semibold">{productionRecord.mortality ?? '-'}</p>
                                </div>
                                <div className="rounded-md border p-3">
                                    <p className="text-xs text-muted-foreground">Closing Balance</p>
                                    <p className="text-xl font-semibold">{productionRecord.closing_balance ?? '-'}</p>
                                </div>
                                <div className="rounded-md border p-3">
                                    <p className="text-xs text-muted-foreground">Laying %</p>
                                    <p className="text-xl font-semibold">
                                        {productionRecord.laying_percentage != null ? `${productionRecord.laying_percentage}%` : '-'}
                                    </p>
                                </div>
                                <div className="rounded-md border p-3">
                                    <p className="text-xs text-muted-foreground">Production</p>
                                    <p className="text-xl font-semibold">{productionRecord.production ?? '-'}</p>
                                </div>
                                <div className="rounded-md border p-3">
                                    <p className="text-xs text-muted-foreground">Breakages</p>
                                    <p className="text-xl font-semibold">{productionRecord.breakages ?? '-'}</p>
                                </div>
                                <div className="rounded-md border p-3">
                                    <p className="text-xs text-muted-foreground">Total Eggs Collected</p>
                                    <p className="text-xl font-semibold">{productionRecord.total_eggs_collected ?? '-'}</p>
                                </div>
                                <div className="rounded-md border p-3">
                                    <p className="text-xs text-muted-foreground">Signature</p>
                                    <p className="text-xl font-semibold">{productionRecord.signed_by || '-'}</p>
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Animal</p>
                            <p className="text-lg">
                                {productionRecord.animal?.name || productionRecord.animal?.animal_id}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Record Date
                            </p>
                            <p className="text-lg">{new Date(productionRecord.record_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Production Type</p>
                            <p className="text-lg capitalize">{productionRecord.production_type}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Quantity</p>
                            <p className="text-lg">
                                {productionRecord.quantity} {productionRecord.unit}
                            </p>
                        </div>
                        {productionRecord.production_type === 'eggs' && (
                            <>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Total Eggs Collected</p>
                                    <p className="text-lg">{productionRecord.total_eggs_collected ?? '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Breakages</p>
                                    <p className="text-lg">{productionRecord.breakages ?? '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Production</p>
                                    <p className="text-lg">{productionRecord.production ?? '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Laying %</p>
                                    <p className="text-lg">
                                        {productionRecord.laying_percentage != null ? `${productionRecord.laying_percentage}%` : '-'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Signature</p>
                                    <p className="text-lg">{productionRecord.signed_by || '-'}</p>
                                </div>
                                <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground">Remarks</p>
                                    <p className="text-lg">{productionRecord.remarks || '-'}</p>
                                </div>
                            </>
                        )}
                        {productionRecord.quality_grade && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Quality Grade</p>
                                <span className={`inline-block px-2 py-1 text-xs rounded ${
                                    productionRecord.quality_grade === 'excellent' 
                                        ? 'bg-green-100 text-green-800'
                                        : productionRecord.quality_grade === 'good'
                                        ? 'bg-blue-100 text-blue-800'
                                        : 'bg-gray-100 text-gray-800'
                                }`}>
                                    {productionRecord.quality_grade}
                                </span>
                            </div>
                        )}
                        {productionRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{productionRecord.notes}</p>
                            </div>
                        )}
                        {productionRecord.recordedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Recorded By</p>
                                <p className="text-lg">{productionRecord.recordedBy.name}</p>
                            </div>
                        )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

