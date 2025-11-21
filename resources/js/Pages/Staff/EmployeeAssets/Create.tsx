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
        asset_name: '',
        description: '',
        serial_number: '',
        asset_type: '',
        assignment_date: new Date().toISOString().split('T')[0],
        condition: 'good',
        status: 'assigned',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/employee-assets');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/employee-assets">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Assign Asset to Employee
                    </h2>
                </div>
            }
        >
            <Head title="Assign Asset" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>New Asset Assignment</CardTitle>
                        <CardDescription>Assign an asset to an employee</CardDescription>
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
                                    <Label htmlFor="asset_name">Asset Name *</Label>
                                    <Input
                                        id="asset_name"
                                        value={data.asset_name}
                                        onChange={(e) => setData('asset_name', e.target.value)}
                                        placeholder="e.g., Laptop, Phone, Tablet"
                                    />
                                    {errors.asset_name && (
                                        <p className="text-sm text-red-600 mt-1">{errors.asset_name}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="serial_number">Serial Number</Label>
                                    <Input
                                        id="serial_number"
                                        value={data.serial_number}
                                        onChange={(e) => setData('serial_number', e.target.value)}
                                    />
                                    {errors.serial_number && (
                                        <p className="text-sm text-red-600 mt-1">{errors.serial_number}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="asset_type">Asset Type</Label>
                                    <Select
                                        value={data.asset_type}
                                        onValueChange={(value) => setData('asset_type', value)}
                                    >
                                        <SelectTrigger id="asset_type">
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="laptop">Laptop</SelectItem>
                                            <SelectItem value="phone">Phone</SelectItem>
                                            <SelectItem value="tablet">Tablet</SelectItem>
                                            <SelectItem value="equipment">Equipment</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <Label htmlFor="assignment_date">Assignment Date *</Label>
                                    <Input
                                        id="assignment_date"
                                        type="date"
                                        value={data.assignment_date}
                                        onChange={(e) => setData('assignment_date', e.target.value)}
                                    />
                                    {errors.assignment_date && (
                                        <p className="text-sm text-red-600 mt-1">{errors.assignment_date}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="condition">Condition *</Label>
                                    <Select
                                        value={data.condition}
                                        onValueChange={(value) => setData('condition', value)}
                                    >
                                        <SelectTrigger id="condition">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="excellent">Excellent</SelectItem>
                                            <SelectItem value="good">Good</SelectItem>
                                            <SelectItem value="fair">Fair</SelectItem>
                                            <SelectItem value="poor">Poor</SelectItem>
                                            <SelectItem value="damaged">Damaged</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.condition && (
                                        <p className="text-sm text-red-600 mt-1">{errors.condition}</p>
                                    )}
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
                                            <SelectItem value="assigned">Assigned</SelectItem>
                                            <SelectItem value="returned">Returned</SelectItem>
                                            <SelectItem value="lost">Lost</SelectItem>
                                            <SelectItem value="damaged">Damaged</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.status && (
                                        <p className="text-sm text-red-600 mt-1">{errors.status}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    rows={3}
                                />
                                {errors.description && (
                                    <p className="text-sm text-red-600 mt-1">{errors.description}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    rows={3}
                                />
                                {errors.notes && (
                                    <p className="text-sm text-red-600 mt-1">{errors.notes}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href="/employee-assets">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Assigning...' : 'Assign Asset'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

