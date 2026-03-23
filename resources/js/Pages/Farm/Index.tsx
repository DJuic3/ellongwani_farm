import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Building2, Globe, MapPin, Plus, Settings, Telescope } from 'lucide-react';
import { useMemo, useState } from 'react';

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

    const activeCount = farms.filter((farm) => farm.is_active).length;
    const inactiveCount = farms.length - activeCount;
    const initialSelectedFarmId = useMemo(() => {
        if (currentFarmId && farms.some((farm) => farm.id === currentFarmId)) {
            return currentFarmId;
        }

        return farms[0]?.id ?? null;
    }, [currentFarmId, farms]);
    const [selectedFarmId, setSelectedFarmId] = useState<number | null>(initialSelectedFarmId);
    const selectedFarm = farms.find((farm) => farm.id === selectedFarmId) ?? null;

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Workspace</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">Manage Farms</h2>
                    </div>
                    <Link href={route('farms.create')}>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Create Farm
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Manage Farms" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Total Farms</CardDescription>
                            <CardTitle className="flex items-center gap-2 text-3xl">
                                <Building2 className="h-6 w-6 text-primary" />
                                {farms.length}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Active Farms</CardDescription>
                            <CardTitle className="text-3xl text-green-600">{activeCount}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Inactive Farms</CardDescription>
                            <CardTitle className="text-3xl text-amber-600">{inactiveCount}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Current Farm</CardDescription>
                            <CardTitle className="truncate text-lg">
                                {farms.find((farm) => farm.id === currentFarmId)?.name || 'Not selected'}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                {farms.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <div className="mx-auto flex max-w-md flex-col items-center gap-3 text-muted-foreground">
                                <Telescope className="h-10 w-10 text-gray-400" />
                                <p>You do not have any farms yet.</p>
                                <Link href={route('farms.create')}>
                                    <Button>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Create Your First Farm
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        {selectedFarm && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Building2 className="h-5 w-5 text-primary" />
                                        {selectedFarm.name}
                                    </CardTitle>
                                    <CardDescription>Brief farm information</CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                                    <p><span className="text-gray-500">Location:</span> {[selectedFarm.city, selectedFarm.country].filter(Boolean).join(', ') || 'Not set'}</p>
                                    <p><span className="text-gray-500">Email:</span> {selectedFarm.email || '-'}</p>
                                    <p><span className="text-gray-500">Phone:</span> {selectedFarm.phone || '-'}</p>
                                    <p><span className="text-gray-500">Timezone:</span> {selectedFarm.timezone}</p>
                                    <p><span className="text-gray-500">Currency:</span> {selectedFarm.currency}</p>
                                    <p><span className="text-gray-500">Unit System:</span> {selectedFarm.unit_system}</p>
                                    <p><span className="text-gray-500">Status:</span> {selectedFarm.is_active ? 'Active' : 'Inactive'}</p>
                                    <p><span className="text-gray-500">Current:</span> {selectedFarm.id === currentFarmId ? 'Yes' : 'No'}</p>
                                </CardContent>
                            </Card>
                        )}

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {farms.map((farm) => (
                                <Card
                                    key={farm.id}
                                    className={`overflow-hidden border shadow-sm transition ${
                                        selectedFarmId === farm.id
                                            ? 'border-primary ring-2 ring-primary/20'
                                            : 'border-gray-200 hover:border-primary/40'
                                    }`}
                                >
                                <CardHeader className="space-y-2 bg-gray-50/60">
                                    <div className="flex items-center justify-between">
                                        <button
                                            type="button"
                                            onClick={() => router.visit(route('farms.show', { farm: farm.id }))}
                                            className="text-left"
                                        >
                                            <CardTitle className="flex items-center gap-2 text-lg">
                                                <Building2 className="h-5 w-5 text-primary" />
                                                {farm.name}
                                            </CardTitle>
                                        </button>
                                        {currentFarmId === farm.id && (
                                            <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                                                Active
                                            </Badge>
                                        )}
                                    </div>
                                    <CardDescription className="flex items-center gap-1">
                                        <MapPin className="h-3.5 w-3.5" />
                                        {[farm.city, farm.country].filter(Boolean).join(', ') || 'Location not set'}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-3 pt-4 text-sm text-gray-600">
                                    <div className="grid grid-cols-2 gap-2">
                                        <p className="text-xs text-gray-500">Email</p>
                                        <p className="truncate text-right">{farm.email || '-'}</p>
                                        <p className="text-xs text-gray-500">Phone</p>
                                        <p className="text-right">{farm.phone || '-'}</p>
                                        <p className="text-xs text-gray-500">Timezone</p>
                                        <p className="flex items-center justify-end gap-1 text-right">
                                            <Globe className="h-3.5 w-3.5" />
                                            {farm.timezone}
                                        </p>
                                        <p className="text-xs text-gray-500">Currency</p>
                                        <p className="text-right">{farm.currency}</p>
                                        <p className="text-xs text-gray-500">Unit System</p>
                                        <p className="text-right capitalize">{farm.unit_system}</p>
                                        <p className="text-xs text-gray-500">Status</p>
                                        <p className="text-right">{farm.is_active ? 'Active' : 'Inactive'}</p>
                                    </div>

                                    <div className="flex gap-2 border-t pt-3">
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            className="w-full"
                                            onClick={() => router.visit(route('farms.show', { farm: farm.id }))}
                                        >
                                            View Overview
                                        </Button>
                                        <Link href={route('farms.edit', { farm: farm.id })}>
                                            <Button variant="outline" size="sm" className="w-full">
                                                <Settings className="mr-1 h-4 w-4" />
                                                Edit
                                            </Button>
                                        </Link>
                                        {currentFarmId !== farm.id && (
                                            <Button size="sm" className="w-full" onClick={() => switchFarm(farm.id)}>
                                                Switch
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                                </Card>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

