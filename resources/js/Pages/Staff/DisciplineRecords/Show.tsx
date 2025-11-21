import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { ArrowLeft, Edit, AlertTriangle, Calendar, FileText, User } from 'lucide-react';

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

interface DisciplineRecord {
    id: number;
    staff_id: number;
    incident_date: string;
    incident_description: string;
    disciplinary_action: string;
    severity: string;
    outcome?: string;
    notes?: string;
    staff?: Staff;
    recorder?: User;
    actionTakenBy?: User;
}

interface Props {
    disciplineRecord: DisciplineRecord;
}

export default function Show({ disciplineRecord }: Props) {
    const getSeverityBadge = (severity: string) => {
        const variants: Record<string, string> = {
            'verbal_warning': 'bg-yellow-100 text-yellow-800',
            'written_warning': 'bg-orange-100 text-orange-800',
            'suspension': 'bg-red-100 text-red-800',
            'termination': 'bg-red-200 text-red-900',
            'other': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[severity] || 'bg-gray-100 text-gray-800'}>
                {severity.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/discipline-records">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                Discipline Record
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {disciplineRecord.staff
                                    ? `${disciplineRecord.staff.first_name} ${disciplineRecord.staff.last_name}`
                                    : 'Employee Discipline'}
                            </p>
                        </div>
                    </div>
                    <Link href={`/discipline-records/${disciplineRecord.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Discipline Record" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Employee & Incident Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Employee & Incident Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employee</p>
                                <p className="text-base font-semibold">
                                    {disciplineRecord.staff
                                        ? `${disciplineRecord.staff.first_name} ${disciplineRecord.staff.last_name} (${disciplineRecord.staff.employee_id})`
                                        : 'N/A'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Incident Date
                                </p>
                                <p className="text-base">
                                    {new Date(disciplineRecord.incident_date).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Severity</p>
                                <div className="mt-1">{getSeverityBadge(disciplineRecord.severity)}</div>
                            </div>
                            {disciplineRecord.recorder && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Recorded By</p>
                                        <p className="text-base">{disciplineRecord.recorder.name}</p>
                                    </div>
                                </>
                            )}
                            {disciplineRecord.actionTakenBy && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Action Taken By</p>
                                        <p className="text-base">{disciplineRecord.actionTakenBy.name}</p>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5" />
                                Incident Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                                    <FileText className="h-4 w-4" />
                                    Incident Description
                                </p>
                                <p className="text-base whitespace-pre-wrap">{disciplineRecord.incident_description}</p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground mb-2">Disciplinary Action Taken</p>
                                <p className="text-base whitespace-pre-wrap">{disciplineRecord.disciplinary_action}</p>
                            </div>
                            {disciplineRecord.outcome && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Outcome</p>
                                        <p className="text-base whitespace-pre-wrap">{disciplineRecord.outcome}</p>
                                    </div>
                                </>
                            )}
                            {disciplineRecord.notes && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                                        <p className="text-base whitespace-pre-wrap">{disciplineRecord.notes}</p>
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

