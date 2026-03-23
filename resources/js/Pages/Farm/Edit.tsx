import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Farm {
    id: number;
    name: string;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    timezone: string;
    currency: string;
    unit_system: 'metric' | 'imperial';
    is_active: boolean;
}

interface Props {
    farm: Farm;
}

export default function EditFarm({ farm }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: farm.name || '',
        email: farm.email || '',
        phone: farm.phone || '',
        address: farm.address || '',
        city: farm.city || '',
        country: farm.country || '',
        timezone: farm.timezone || 'UTC',
        currency: farm.currency || 'USD',
        unit_system: farm.unit_system || 'metric',
        is_active: farm.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('farms.update', { farm: farm.id }));
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={route('farms.index')}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">Edit Farm</h2>
                </div>
            }
        >
            <Head title="Edit Farm" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full max-w-3xl">
                    <CardHeader>
                        <CardTitle>Update Farm</CardTitle>
                        <CardDescription>Update farm details and settings.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <Label htmlFor="name">Farm Name *</Label>
                                <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                            </div>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                                    {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input id="phone" value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                                    {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="address">Address</Label>
                                <Input id="address" value={data.address} onChange={(e) => setData('address', e.target.value)} />
                                {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
                            </div>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div>
                                    <Label htmlFor="city">City</Label>
                                    <Input id="city" value={data.city} onChange={(e) => setData('city', e.target.value)} />
                                    {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="country">Country</Label>
                                    <Input id="country" value={data.country} onChange={(e) => setData('country', e.target.value)} />
                                    {errors.country && <p className="mt-1 text-sm text-red-600">{errors.country}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
                                <div>
                                    <Label htmlFor="timezone">Timezone *</Label>
                                    <Input id="timezone" value={data.timezone} onChange={(e) => setData('timezone', e.target.value)} />
                                    {errors.timezone && <p className="mt-1 text-sm text-red-600">{errors.timezone}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="currency">Currency *</Label>
                                    <Input
                                        id="currency"
                                        value={data.currency}
                                        maxLength={3}
                                        onChange={(e) => setData('currency', e.target.value.toUpperCase())}
                                    />
                                    {errors.currency && <p className="mt-1 text-sm text-red-600">{errors.currency}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="unit_system">Unit System *</Label>
                                    <Select
                                        value={data.unit_system}
                                        onValueChange={(value) => setData('unit_system', value as 'metric' | 'imperial')}
                                    >
                                        <SelectTrigger id="unit_system">
                                            <SelectValue placeholder="Select unit system" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="metric">Metric</SelectItem>
                                            <SelectItem value="imperial">Imperial</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.unit_system && <p className="mt-1 text-sm text-red-600">{errors.unit_system}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="is_active">Status *</Label>
                                    <Select
                                        value={data.is_active ? 'active' : 'inactive'}
                                        onValueChange={(value) => setData('is_active', value === 'active')}
                                    >
                                        <SelectTrigger id="is_active">
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="inactive">Inactive</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.is_active && <p className="mt-1 text-sm text-red-600">{errors.is_active}</p>}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3">
                                <Link href={route('farms.index')}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

