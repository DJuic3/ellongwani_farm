import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { Checkbox } from '@/Components/ui/checkbox';
import { ArrowLeft, Edit, User, Calendar, CheckCircle2, XCircle } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface ExitClearance {
    id: number;
    staff_id: number;
    exit_date: string;
    exit_type: string;
    reason?: string;
    status: string;
    asset_returned: boolean;
    asset_return_date?: string;
    documents_handed_over: boolean;
    documents_handover_date?: string;
    system_access_revoked: boolean;
    access_revoked_date?: string;
    final_payment_processed: boolean;
    final_payment_date?: string;
    exit_interview_completed: boolean;
    exit_interview_date?: string;
    exit_interview_notes?: string;
    clearance_completion_date?: string;
    notes?: string;
    staff?: Staff;
}

interface Props {
    exitClearance: ExitClearance;
}

export default function Show({ exitClearance }: Props) {
    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'initiated': 'bg-yellow-100 text-yellow-800',
            'in_progress': 'bg-blue-100 text-blue-800',
            'completed': 'bg-green-100 text-green-800',
            'cancelled': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    const getExitTypeBadge = (type: string) => {
        const variants: Record<string, string> = {
            'resignation': 'bg-blue-100 text-blue-800',
            'termination': 'bg-red-100 text-red-800',
            'retirement': 'bg-purple-100 text-purple-800',
            'end_of_contract': 'bg-gray-100 text-gray-800',
            'other': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[type] || 'bg-gray-100 text-gray-800'}>
                {type.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    const clearanceItems = [
        { label: 'Asset Returned', completed: exitClearance.asset_returned, date: exitClearance.asset_return_date },
        { label: 'Documents Handed Over', completed: exitClearance.documents_handed_over, date: exitClearance.documents_handover_date },
        { label: 'System Access Revoked', completed: exitClearance.system_access_revoked, date: exitClearance.access_revoked_date },
        { label: 'Final Payment Processed', completed: exitClearance.final_payment_processed, date: exitClearance.final_payment_date },
        { label: 'Exit Interview Completed', completed: exitClearance.exit_interview_completed, date: exitClearance.exit_interview_date },
    ];

    const completedCount = clearanceItems.filter(item => item.completed).length;
    const progress = (completedCount / clearanceItems.length) * 100;

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/exit-clearances">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                Exit Clearance
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {exitClearance.staff
                                    ? `${exitClearance.staff.first_name} ${exitClearance.staff.last_name}`
                                    : 'Employee Exit'}
                            </p>
                        </div>
                    </div>
                    <Link href={`/exit-clearances/${exitClearance.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Exit Clearance" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Progress Overview */}
                <Card>
                    <CardHeader>
                        <CardTitle>Clearance Progress</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium">Overall Progress</span>
                                    <span className="text-sm text-muted-foreground">
                                        {completedCount} of {clearanceItems.length} items completed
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
                                {clearanceItems.map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            {item.completed ? (
                                                <CheckCircle2 className="h-5 w-5 text-green-600" />
                                            ) : (
                                                <XCircle className="h-5 w-5 text-gray-400" />
                                            )}
                                            <span className={item.completed ? 'font-medium' : 'text-muted-foreground'}>
                                                {item.label}
                                            </span>
                                        </div>
                                        {item.completed && item.date && (
                                            <span className="text-sm text-muted-foreground">
                                                {new Date(item.date).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Employee & Exit Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Employee & Exit Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employee</p>
                                <p className="text-base font-semibold">
                                    {exitClearance.staff
                                        ? `${exitClearance.staff.first_name} ${exitClearance.staff.last_name} (${exitClearance.staff.employee_id})`
                                        : 'N/A'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Exit Date
                                </p>
                                <p className="text-base">
                                    {new Date(exitClearance.exit_date).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Exit Type</p>
                                <div className="mt-1">{getExitTypeBadge(exitClearance.exit_type)}</div>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <div className="mt-1">{getStatusBadge(exitClearance.status)}</div>
                            </div>
                            {exitClearance.clearance_completion_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Completion Date</p>
                                        <p className="text-base">
                                            {new Date(exitClearance.clearance_completion_date).toLocaleDateString()}
                                        </p>
                                    </div>
                                </>
                            )}
                            {exitClearance.reason && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Reason</p>
                                        <p className="text-base whitespace-pre-wrap">{exitClearance.reason}</p>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Exit Interview & Notes */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Exit Interview & Notes</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {exitClearance.exit_interview_notes && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-2">Exit Interview Notes</p>
                                    <p className="text-base whitespace-pre-wrap">{exitClearance.exit_interview_notes}</p>
                                </div>
                            )}
                            {exitClearance.notes && (
                                <>
                                    {exitClearance.exit_interview_notes && <Separator />}
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                                        <p className="text-base whitespace-pre-wrap">{exitClearance.notes}</p>
                                    </div>
                                </>
                            )}
                            {!exitClearance.exit_interview_notes && !exitClearance.notes && (
                                <p className="text-muted-foreground">No notes available.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

