import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { Checkbox } from '@/Components/ui/checkbox';
import { ArrowLeft } from 'lucide-react';

interface ExitClearance {
    id: number;
    exit_date: string;
    exit_type: string;
    reason?: string;
    asset_returned: boolean;
    documents_handed_over: boolean;
    system_access_revoked: boolean;
    final_payment_processed: boolean;
    exit_interview_completed: boolean;
    status: string;
    exit_interview_notes?: string;
    notes?: string;
}

interface Props {
    exitClearance: ExitClearance;
}

export default function Edit({ exitClearance }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        exit_date: exitClearance.exit_date,
        exit_type: exitClearance.exit_type,
        reason: exitClearance.reason || '',
        asset_returned: exitClearance.asset_returned,
        documents_handed_over: exitClearance.documents_handed_over,
        system_access_revoked: exitClearance.system_access_revoked,
        final_payment_processed: exitClearance.final_payment_processed,
        exit_interview_completed: exitClearance.exit_interview_completed,
        status: exitClearance.status,
        exit_interview_notes: exitClearance.exit_interview_notes || '',
        notes: exitClearance.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/exit-clearances/${exitClearance.id}`);
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/exit-clearances/${exitClearance.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Edit Exit Clearance
                    </h2>
                </div>
            }
        >
            <Head title="Edit Exit Clearance" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="max-w-3xl mx-auto">
                    <CardHeader>
                        <CardTitle>Update Exit Clearance</CardTitle>
                        <CardDescription>Track exit clearance progress</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="exit_date">Exit Date *</Label>
                                    <Input
                                        id="exit_date"
                                        type="date"
                                        value={data.exit_date}
                                        onChange={(e) => setData('exit_date', e.target.value)}
                                    />
                                    {errors.exit_date && (
                                        <p className="text-sm text-red-600 mt-1">{errors.exit_date}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="exit_type">Exit Type *</Label>
                                    <Select
                                        value={data.exit_type}
                                        onValueChange={(value) => setData('exit_type', value)}
                                    >
                                        <SelectTrigger id="exit_type">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="resignation">Resignation</SelectItem>
                                            <SelectItem value="termination">Termination</SelectItem>
                                            <SelectItem value="retirement">Retirement</SelectItem>
                                            <SelectItem value="end_of_contract">End of Contract</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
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
                                        <SelectItem value="initiated">Initiated</SelectItem>
                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="reason">Reason</Label>
                                <Textarea
                                    id="reason"
                                    value={data.reason}
                                    onChange={(e) => setData('reason', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div className="space-y-3">
                                <Label>Clearance Checklist</Label>
                                <div className="space-y-2">
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="asset_returned"
                                            checked={data.asset_returned}
                                            onCheckedChange={(checked) => setData('asset_returned', checked === true)}
                                        />
                                        <Label htmlFor="asset_returned" className="font-normal">
                                            Asset Returned
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="documents_handed_over"
                                            checked={data.documents_handed_over}
                                            onCheckedChange={(checked) => setData('documents_handed_over', checked === true)}
                                        />
                                        <Label htmlFor="documents_handed_over" className="font-normal">
                                            Documents Handed Over
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="system_access_revoked"
                                            checked={data.system_access_revoked}
                                            onCheckedChange={(checked) => setData('system_access_revoked', checked === true)}
                                        />
                                        <Label htmlFor="system_access_revoked" className="font-normal">
                                            System Access Revoked
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="final_payment_processed"
                                            checked={data.final_payment_processed}
                                            onCheckedChange={(checked) => setData('final_payment_processed', checked === true)}
                                        />
                                        <Label htmlFor="final_payment_processed" className="font-normal">
                                            Final Payment Processed
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="exit_interview_completed"
                                            checked={data.exit_interview_completed}
                                            onCheckedChange={(checked) => setData('exit_interview_completed', checked === true)}
                                        />
                                        <Label htmlFor="exit_interview_completed" className="font-normal">
                                            Exit Interview Completed
                                        </Label>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="exit_interview_notes">Exit Interview Notes</Label>
                                <Textarea
                                    id="exit_interview_notes"
                                    value={data.exit_interview_notes}
                                    onChange={(e) => setData('exit_interview_notes', e.target.value)}
                                    rows={4}
                                />
                            </div>

                            <div>
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href={`/exit-clearances/${exitClearance.id}`}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Updating...' : 'Update Exit Clearance'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

