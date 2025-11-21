import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { ArrowLeft, Edit, User, Calendar, Target, Star, TrendingUp } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface PerformanceAppraisal {
    id: number;
    staff_id: number;
    appraisal_period: string;
    period_start_date: string;
    period_end_date: string;
    overall_rating?: number;
    rating_description?: string;
    goals_set: number;
    goals_achieved: number;
    strengths?: string;
    areas_for_improvement?: string;
    development_plan?: string;
    manager_comments?: string;
    employee_comments?: string;
    status: string;
    review_date?: string;
    completion_date?: string;
    staff?: Staff;
}

interface Props {
    appraisal: PerformanceAppraisal;
}

export default function Show({ appraisal }: Props) {
    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'draft': 'bg-gray-100 text-gray-800',
            'in_progress': 'bg-yellow-100 text-yellow-800',
            'completed': 'bg-green-100 text-green-800',
            'approved': 'bg-blue-100 text-blue-800',
            'cancelled': 'bg-red-100 text-red-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    const getRatingBadge = (rating?: number) => {
        if (!rating) return <span className="text-muted-foreground">Not Rated</span>;
        const variants: Record<number, string> = {
            5: 'bg-green-100 text-green-800',
            4: 'bg-blue-100 text-blue-800',
            3: 'bg-yellow-100 text-yellow-800',
            2: 'bg-orange-100 text-orange-800',
            1: 'bg-red-100 text-red-800',
        };
        return (
            <Badge className={variants[rating] || 'bg-gray-100 text-gray-800'}>
                {rating}/5 {appraisal.rating_description ? `(${appraisal.rating_description})` : ''}
            </Badge>
        );
    };

    const goalAchievementRate = appraisal.goals_set > 0 
        ? (appraisal.goals_achieved / appraisal.goals_set) * 100 
        : 0;

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/performance-appraisals">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                Performance Appraisal
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {appraisal.appraisal_period}
                            </p>
                        </div>
                    </div>
                    <Link href={`/performance-appraisals/${appraisal.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Performance Appraisal: ${appraisal.appraisal_period}`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Overall Rating</CardDescription>
                            <CardTitle className="text-3xl">
                                {appraisal.overall_rating ? `${appraisal.overall_rating}/5` : 'N/A'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {getRatingBadge(appraisal.overall_rating)}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Goals Set</CardDescription>
                            <CardTitle className="text-3xl">{appraisal.goals_set}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Goals Achieved</CardDescription>
                            <CardTitle className="text-3xl">{appraisal.goals_achieved}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Achievement Rate</CardDescription>
                            <CardTitle className="text-3xl">{goalAchievementRate.toFixed(0)}%</CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Employee & Period Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Employee Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employee</p>
                                <p className="text-base font-semibold">
                                    {appraisal.staff
                                        ? `${appraisal.staff.first_name} ${appraisal.staff.last_name} (${appraisal.staff.employee_id})`
                                        : 'N/A'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Appraisal Period
                                </p>
                                <p className="text-base font-semibold">{appraisal.appraisal_period}</p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Period Dates</p>
                                <p className="text-base">
                                    {new Date(appraisal.period_start_date).toLocaleDateString()} - {' '}
                                    {new Date(appraisal.period_end_date).toLocaleDateString()}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <div className="mt-1">{getStatusBadge(appraisal.status)}</div>
                            </div>
                            {appraisal.completion_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Completion Date</p>
                                        <p className="text-base">
                                            {new Date(appraisal.completion_date).toLocaleDateString()}
                                        </p>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Goals & Rating */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Target className="h-5 w-5" />
                                Goals & Rating
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm font-medium text-muted-foreground">Goal Achievement</p>
                                    <span className="text-sm text-muted-foreground">
                                        {appraisal.goals_achieved}/{appraisal.goals_set}
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3">
                                    <div
                                        className="bg-blue-600 h-3 rounded-full transition-all"
                                        style={{ width: `${goalAchievementRate}%` }}
                                    />
                                </div>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground mb-2">Overall Rating</p>
                                <div>{getRatingBadge(appraisal.overall_rating)}</div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Feedback Sections */}
                {appraisal.strengths && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5" />
                                Strengths
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-base whitespace-pre-wrap">{appraisal.strengths}</p>
                        </CardContent>
                    </Card>
                )}

                {appraisal.areas_for_improvement && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Areas for Improvement</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-base whitespace-pre-wrap">{appraisal.areas_for_improvement}</p>
                        </CardContent>
                    </Card>
                )}

                {appraisal.development_plan && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Development Plan</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-base whitespace-pre-wrap">{appraisal.development_plan}</p>
                        </CardContent>
                    </Card>
                )}

                {appraisal.manager_comments && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Manager Comments</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-base whitespace-pre-wrap">{appraisal.manager_comments}</p>
                        </CardContent>
                    </Card>
                )}

                {appraisal.employee_comments && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Employee Comments</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-base whitespace-pre-wrap">{appraisal.employee_comments}</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

