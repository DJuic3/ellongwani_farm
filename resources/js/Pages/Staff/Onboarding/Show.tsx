import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { ArrowLeft, Edit, CheckCircle2, Circle, User, Calendar, FileText } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface User {
    id: number;
    name: string;
}

interface OnboardingRecord {
    id: number;
    staff_id: number;
    step: string;
    status: string;
    orientation_completed: boolean;
    orientation_completed_at?: string;
    documents_completed: boolean;
    documents_completed_at?: string;
    equipment_completed: boolean;
    equipment_completed_at?: string;
    training_completed: boolean;
    training_completed_at?: string;
    completion_completed: boolean;
    completion_completed_at?: string;
    completion_date?: string;
    notes?: string;
    staff?: Staff;
    assignedTo?: User;
}

interface Props {
    onboarding: OnboardingRecord;
}

export default function Show({ onboarding }: Props) {
    const steps = [
        { key: 'orientation', label: 'Orientation', completed: onboarding.orientation_completed, date: onboarding.orientation_completed_at },
        { key: 'documents', label: 'Documents', completed: onboarding.documents_completed, date: onboarding.documents_completed_at },
        { key: 'equipment', label: 'Equipment', completed: onboarding.equipment_completed, date: onboarding.equipment_completed_at },
        { key: 'training', label: 'Training', completed: onboarding.training_completed, date: onboarding.training_completed_at },
        { key: 'completion', label: 'Completion', completed: onboarding.completion_completed, date: onboarding.completion_completed_at },
    ];

    const completedCount = steps.filter(s => s.completed).length;
    const progress = (completedCount / steps.length) * 100;

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/onboarding">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                Onboarding Record
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {onboarding.staff 
                                    ? `${onboarding.staff.first_name} ${onboarding.staff.last_name}`
                                    : 'Employee Onboarding'}
                            </p>
                        </div>
                    </div>
                    <Link href={`/onboarding/${onboarding.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Onboarding Record" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Progress Overview */}
                <Card>
                    <CardHeader>
                        <CardTitle>Onboarding Progress</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium">Overall Progress</span>
                                    <span className="text-sm text-muted-foreground">
                                        {completedCount} of {steps.length} steps completed
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3">
                                    <div
                                        className="bg-blue-600 h-3 rounded-full transition-all"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-3">
                                {steps.map((step, idx) => (
                                    <div key={step.key} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            {step.completed ? (
                                                <CheckCircle2 className="h-5 w-5 text-green-600" />
                                            ) : (
                                                <Circle className="h-5 w-5 text-gray-400" />
                                            )}
                                            <span className={step.completed ? 'font-medium' : 'text-muted-foreground'}>
                                                {step.label}
                                            </span>
                                        </div>
                                        {step.completed && step.date && (
                                            <span className="text-sm text-muted-foreground">
                                                {new Date(step.date).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Details */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employee</p>
                                <p className="text-base font-semibold">
                                    {onboarding.staff
                                        ? `${onboarding.staff.first_name} ${onboarding.staff.last_name} (${onboarding.staff.employee_id})`
                                        : 'N/A'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Current Step</p>
                                <Badge className="mt-1">
                                    {onboarding.step.toUpperCase()}
                                </Badge>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <Badge className={`mt-1 ${
                                    onboarding.status === 'completed' ? 'bg-green-100 text-green-800' :
                                    onboarding.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'
                                }`}>
                                    {onboarding.status.replace('_', ' ').toUpperCase()}
                                </Badge>
                            </div>
                            {onboarding.completion_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Completion Date</p>
                                        <p className="text-base">
                                            {new Date(onboarding.completion_date).toLocaleDateString()}
                                        </p>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Assignment</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {onboarding.assignedTo ? (
                                <div className="flex items-center gap-3">
                                    <User className="h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Assigned To</p>
                                        <p className="text-base font-semibold">{onboarding.assignedTo.name}</p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-muted-foreground">Not assigned</p>
                            )}
                            {onboarding.notes && (
                                <>
                                    <Separator className="my-4" />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                                        <p className="text-base whitespace-pre-wrap">{onboarding.notes}</p>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

