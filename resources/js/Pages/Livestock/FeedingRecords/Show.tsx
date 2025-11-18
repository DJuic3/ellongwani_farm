import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, Clock } from 'lucide-react';

interface FeedingRecord {
    id: number;
    feeding_date: string;
    feeding_time: string;
    feed_type: string;
    quantity: number;
    unit: string;
    supplements: string;
    notes: string;
    animal: { animal_id: string; name: string } | null;
    feeding_group: string;
    recordedBy: { name: string } | null;
}

interface Props {
    feedingRecord: FeedingRecord;
}

export default function Show({ feedingRecord }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/feeding-records">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Feeding Record
                        </h2>
                    </div>
                    <Link href={`/feeding-records/${feedingRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Feeding Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Feeding Record Details</CardTitle>
                    <CardDescription>Animal feeding and nutrition information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Feeding Date
                            </p>
                            <p className="text-lg">{new Date(feedingRecord.feeding_date).toLocaleDateString()}</p>
                        </div>
                        {feedingRecord.feeding_time && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Clock className="h-4 w-4" />
                                    Feeding Time
                                </p>
                                <p className="text-lg">{feedingRecord.feeding_time}</p>
                            </div>
                        )}
                        {feedingRecord.animal ? (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Animal</p>
                                <p className="text-lg">
                                    {feedingRecord.animal.name || feedingRecord.animal.animal_id}
                                </p>
                            </div>
                        ) : (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Feeding Group</p>
                                <p className="text-lg">{feedingRecord.feeding_group || '-'}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Feed Type</p>
                            <p className="text-lg">{feedingRecord.feed_type}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Quantity</p>
                            <p className="text-lg">
                                {feedingRecord.quantity} {feedingRecord.unit}
                            </p>
                        </div>
                        {feedingRecord.supplements && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Supplements</p>
                                <p className="text-lg">{feedingRecord.supplements}</p>
                            </div>
                        )}
                        {feedingRecord.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{feedingRecord.notes}</p>
                            </div>
                        )}
                        {feedingRecord.recordedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Recorded By</p>
                                <p className="text-lg">{feedingRecord.recordedBy.name}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

