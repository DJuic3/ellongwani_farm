import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';

interface FarmItem {
    id: number;
    name: string;
    email?: string | null;
    phone?: string | null;
    city?: string | null;
    country?: string | null;
    timezone: string;
    currency: string;
    unit_system: 'metric' | 'imperial';
    is_active: boolean;
}

interface Props {
    farms: FarmItem[];
    currentFarmId?: number | null;
}

export default function FarmIndex({ farms, currentFarmId }: Props) {
    const switchFarm = (farmId: number) => {
        router.post(route('farms.switch'), { farm_id: farmId }, { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">Manage Farms</h2>
                    <Link href={route('farms.create')}>
                        <Button>Create Farm</Button>
                    </Link>
                </div>
            }
        >
            <Head title="Manage Farms" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {farms.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                            You do not have any farms yet.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {farms.map((farm) => (
                            <Card key={farm.id}>
                                <CardHeader className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-lg">{farm.name}</CardTitle>
                                        {currentFarmId === farm.id && (
                                            <span className="rounded bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">
                                                Active
                                            </span>
                                        )}
                                    </div>
                                    <CardDescription>
                                        {[farm.city, farm.country].filter(Boolean).join(', ') || 'Location not set'}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-2 text-sm text-gray-600">
                                    <p>Email: {farm.email || '-'}</p>
                                    <p>Phone: {farm.phone || '-'}</p>
                                    <p>Timezone: {farm.timezone}</p>
                                    <p>Currency: {farm.currency}</p>
                                    <p>Unit System: {farm.unit_system}</p>
                                    <p>Status: {farm.is_active ? 'Active' : 'Inactive'}</p>

                                    <div className="flex gap-2 pt-3">
                                        <Link href={route('farms.edit', { farm: farm.id })}>
                                            <Button variant="outline" size="sm">
                                                Edit
                                            </Button>
                                        </Link>
                                        {currentFarmId !== farm.id && (
                                            <Button size="sm" onClick={() => switchFarm(farm.id)}>
                                                Switch
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

