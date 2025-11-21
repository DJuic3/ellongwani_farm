import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { ArrowLeft } from 'lucide-react';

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
}

interface Props {
    appraisal: PerformanceAppraisal;
    staff: Staff[];
}

export default function Edit({ appraisal, staff = [] }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        appraisal_period: appraisal.appraisal_period,
        period_start_date: appraisal.period_start_date,
        period_end_date: appraisal.period_end_date,
        overall_rating: appraisal.overall_rating?.toString() || '',
        rating_description: appraisal.rating_description || '',
        goals_set: appraisal.goals_set,
        goals_achieved: appraisal.goals_achieved,
        strengths: appraisal.strengths || '',
        areas_for_improvement: appraisal.areas_for_improvement || '',
        development_plan: appraisal.development_plan || '',
        manager_comments: appraisal.manager_comments || '',
        employee_comments: appraisal.employee_comments || '',
        status: appraisal.status,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = {
            ...data,
            overall_rating: data.overall_rating ? parseInt(data.overall_rating) : null,
        };
        put(`/performance-appraisals/${appraisal.id}`, {
            data: formData,
        });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/performance-appraisals/${appraisal.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Edit Performance Appraisal
                    </h2>
                </div>
            }
        >
            <Head title="Edit Performance Appraisal" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="max-w-3xl mx-auto">
                    <CardHeader>
                        <CardTitle>Update Performance Appraisal</CardTitle>
                        <CardDescription>{appraisal.appraisal_period}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <Label htmlFor="appraisal_period">Appraisal Period *</Label>
                                <Input
                                    id="appraisal_period"
                                    value={data.appraisal_period}
                                    onChange={(e) => setData('appraisal_period', e.target.value)}
                                />
                                {errors.appraisal_period && (
                                    <p className="text-sm text-red-600 mt-1">{errors.appraisal_period}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="period_start_date">Period Start Date *</Label>
                                    <Input
                                        id="period_start_date"
                                        type="date"
                                        value={data.period_start_date}
                                        onChange={(e) => setData('period_start_date', e.target.value)}
                                    />
                                    {errors.period_start_date && (
                                        <p className="text-sm text-red-600 mt-1">{errors.period_start_date}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="period_end_date">Period End Date *</Label>
                                    <Input
                                        id="period_end_date"
                                        type="date"
                                        value={data.period_end_date}
                                        onChange={(e) => setData('period_end_date', e.target.value)}
                                        min={data.period_start_date}
                                    />
                                    {errors.period_end_date && (
                                        <p className="text-sm text-red-600 mt-1">{errors.period_end_date}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="overall_rating">Overall Rating (1-5)</Label>
                                    <Select
                                        value={data.overall_rating}
                                        onValueChange={(value) => {
                                            setData('overall_rating', value);
                                            // Auto-set rating description
                                            const descriptions: Record<string, string> = {
                                                '5': 'excellent',
                                                '4': 'good',
                                                '3': 'satisfactory',
                                                '2': 'needs_improvement',
                                                '1': 'unsatisfactory',
                                            };
                                            if (descriptions[value]) {
                                                setData('rating_description', descriptions[value]);
                                            }
                                        }}
                                    >
                                        <SelectTrigger id="overall_rating">
                                            <SelectValue placeholder="Select rating" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="5">5 - Excellent</SelectItem>
                                            <SelectItem value="4">4 - Good</SelectItem>
                                            <SelectItem value="3">3 - Satisfactory</SelectItem>
                                            <SelectItem value="2">2 - Needs Improvement</SelectItem>
                                            <SelectItem value="1">1 - Unsatisfactory</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label htmlFor="status">Status *</Label>
                                    <Select
                                        value={data.status}
                                        onValueChange={(value) => setData('status', value)}
                                    >
                                        <SelectTrigger id="status">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="draft">Draft</SelectItem>
                                            <SelectItem value="in_progress">In Progress</SelectItem>
                                            <SelectItem value="completed">Completed</SelectItem>
                                            <SelectItem value="approved">Approved</SelectItem>
                                            <SelectItem value="cancelled">Cancelled</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="goals_set">Goals Set</Label>
                                    <Input
                                        id="goals_set"
                                        type="number"
                                        min="0"
                                        value={data.goals_set}
                                        onChange={(e) => setData('goals_set', parseInt(e.target.value) || 0)}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="goals_achieved">Goals Achieved</Label>
                                    <Input
                                        id="goals_achieved"
                                        type="number"
                                        min="0"
                                        value={data.goals_achieved}
                                        onChange={(e) => setData('goals_achieved', parseInt(e.target.value) || 0)}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="strengths">Strengths</Label>
                                <Textarea
                                    id="strengths"
                                    value={data.strengths}
                                    onChange={(e) => setData('strengths', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div>
                                <Label htmlFor="areas_for_improvement">Areas for Improvement</Label>
                                <Textarea
                                    id="areas_for_improvement"
                                    value={data.areas_for_improvement}
                                    onChange={(e) => setData('areas_for_improvement', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div>
                                <Label htmlFor="development_plan">Development Plan</Label>
                                <Textarea
                                    id="development_plan"
                                    value={data.development_plan}
                                    onChange={(e) => setData('development_plan', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div>
                                <Label htmlFor="manager_comments">Manager Comments</Label>
                                <Textarea
                                    id="manager_comments"
                                    value={data.manager_comments}
                                    onChange={(e) => setData('manager_comments', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div>
                                <Label htmlFor="employee_comments">Employee Comments</Label>
                                <Textarea
                                    id="employee_comments"
                                    value={data.employee_comments}
                                    onChange={(e) => setData('employee_comments', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href={`/performance-appraisals/${appraisal.id}`}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Updating...' : 'Update Appraisal'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

