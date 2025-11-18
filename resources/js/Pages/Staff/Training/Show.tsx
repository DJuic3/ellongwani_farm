import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
}

interface Training {
    id: number;
    training_title: string;
    description?: string;
    training_type: string;
    training_date: string;
    completion_date?: string;
    status: string;
    provider?: string;
    instructor?: string;
    location?: string;
    duration_hours?: number;
    cost?: number;
    currency: string;
    certification_required: string;
    certification_number?: string;
    certification_expiry_date?: string;
    notes?: string;
    staff: Staff;
}

interface Props {
    training: Training;
}

export default function Show({ training }: Props) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this training record?')) {
            router.delete(`/training/${training.id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/training">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {training.training_title}
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/training/${training.id}/edit`}>
                            <Button>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Button>
                        </Link>
                        <Button variant="destructive" onClick={handleDelete}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Training: ${training.training_title}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>{training.training_title}</CardTitle>
                    <CardDescription>Training record details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Staff Member</p>
                            <p className="text-lg font-semibold">
                                {training.staff ? `${training.staff.first_name} ${training.staff.last_name}` : '-'}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Training Type</p>
                            <p className="text-lg capitalize">{training.training_type}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <p className="text-lg capitalize">{training.status.replace('_', ' ')}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Training Date</p>
                            <p className="text-lg">{new Date(training.training_date).toLocaleDateString()}</p>
                        </div>
                        {training.completion_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Completion Date</p>
                                <p className="text-lg">{new Date(training.completion_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {training.duration_hours && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Duration</p>
                                <p className="text-lg">{training.duration_hours} hours</p>
                            </div>
                        )}
                        {training.cost && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Cost</p>
                                <p className="text-lg">{training.currency} {training.cost.toLocaleString()}</p>
                            </div>
                        )}
                        {training.provider && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Provider</p>
                                <p className="text-lg">{training.provider}</p>
                            </div>
                        )}
                        {training.instructor && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Instructor</p>
                                <p className="text-lg">{training.instructor}</p>
                            </div>
                        )}
                        {training.location && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Location</p>
                                <p className="text-lg">{training.location}</p>
                            </div>
                        )}
                        {training.certification_required === 'yes' && (
                            <>
                                {training.certification_number && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Certification Number</p>
                                        <p className="text-lg">{training.certification_number}</p>
                                    </div>
                                )}
                                {training.certification_expiry_date && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Certification Expiry</p>
                                        <p className="text-lg">{new Date(training.certification_expiry_date).toLocaleDateString()}</p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {training.description && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Description</p>
                            <p className="text-base">{training.description}</p>
                        </div>
                    )}

                    {training.notes && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                            <p className="text-base">{training.notes}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

