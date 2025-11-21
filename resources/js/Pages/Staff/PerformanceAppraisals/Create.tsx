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

interface Props {
    staff: Staff[];
}

export default function Create({ staff = [] }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        staff_id: '',
        appraisal_period: '',
        period_start_date: '',
        period_end_date: '',
        goals_set: 0,
        goals_achieved: 0,
        strengths: '',
        areas_for_improvement: '',
        development_plan: '',
        manager_comments: '',
        employee_comments: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/performance-appraisals');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/performance-appraisals">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Create Performance Appraisal
                    </h2>
                </div>
            }
        >
            <Head title="Create Performance Appraisal" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>New Performance Appraisal</CardTitle>
                        <CardDescription>Create a performance review for an employee</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="staff_id">Employee *</Label>
                                    <Select
                                        value={data.staff_id}
                                        onValueChange={(value) => setData('staff_id', value)}
                                    >
                                        <SelectTrigger id="staff_id">
                                            <SelectValue placeholder="Select employee" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {staff.map((s) => (
                                                <SelectItem key={s.id} value={s.id.toString()}>
                                                    {s.first_name} {s.last_name} ({s.employee_id})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.staff_id && (
                                        <p className="text-sm text-red-600 mt-1">{errors.staff_id}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="appraisal_period">Appraisal Period *</Label>
                                    <Input
                                        id="appraisal_period"
                                        value={data.appraisal_period}
                                        onChange={(e) => setData('appraisal_period', e.target.value)}
                                        placeholder="e.g., Q1 2024, Annual 2024"
                                    />
                                    {errors.appraisal_period && (
                                        <p className="text-sm text-red-600 mt-1">{errors.appraisal_period}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="strengths">Strengths</Label>
                                    <Textarea
                                        id="strengths"
                                        value={data.strengths}
                                        onChange={(e) => setData('strengths', e.target.value)}
                                        rows={3}
                                        placeholder="List employee strengths..."
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="areas_for_improvement">Areas for Improvement</Label>
                                    <Textarea
                                        id="areas_for_improvement"
                                        value={data.areas_for_improvement}
                                        onChange={(e) => setData('areas_for_improvement', e.target.value)}
                                        rows={3}
                                        placeholder="Areas that need improvement..."
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="development_plan">Development Plan</Label>
                                <Textarea
                                    id="development_plan"
                                    value={data.development_plan}
                                    onChange={(e) => setData('development_plan', e.target.value)}
                                    rows={3}
                                    placeholder="Development plan for the employee..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="manager_comments">Manager Comments</Label>
                                    <Textarea
                                        id="manager_comments"
                                        value={data.manager_comments}
                                        onChange={(e) => setData('manager_comments', e.target.value)}
                                        rows={3}
                                        placeholder="Manager's comments..."
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="employee_comments">Employee Comments</Label>
                                    <Textarea
                                        id="employee_comments"
                                        value={data.employee_comments}
                                        onChange={(e) => setData('employee_comments', e.target.value)}
                                        rows={3}
                                        placeholder="Employee's comments..."
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href="/performance-appraisals">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Creating...' : 'Create Appraisal'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

