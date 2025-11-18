import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';

interface UserProfile {
    id: number;
    name: string;
    email: string;
    current_farm?: { id: number; name: string; location?: string | null } | null;
    farms?: Array<{ id: number; name: string; location?: string | null }>;
    roles?: string[];
    permissions?: string[];
    created_at?: string;
    updated_at?: string;
    email_verified_at?: string | null;
    staff?: {
        employee_id?: string;
        first_name?: string;
        last_name?: string;
        email?: string | null;
        phone?: string | null;
        employment_type?: string;
        position?: string | null;
        department?: string | null;
        wage_type?: string;
        wage_amount?: number | null;
        currency?: string;
        status?: string;
        hire_date?: string;
        notes?: string | null;
        farm?: { id: number; name: string; location?: string | null } | null;
    } | null;
}

export default function Edit({
    mustVerifyEmail,
    status,
    userProfile,
}: PageProps<{ mustVerifyEmail: boolean; status?: string; userProfile?: UserProfile | null }>) {
    if (!userProfile) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Profile" />
                <div className="px-4 py-12 sm:px-6 lg:px-8">
                    <Card className="max-w-3xl mx-auto">
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">Unable to load your profile details.</p>
                        </CardContent>
                    </Card>
                </div>
            </AuthenticatedLayout>
        );
    }
    const formattedDate = (value?: string | null) =>
        value ? new Date(value).toLocaleString() : '—';

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex flex-col gap-1">
                    <p className="text-xs uppercase tracking-wide text-gray-500">Account Center</p>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Profile
                    </h2>
                </div>
            }
        >
            <Head title="Profile" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <Card className="border-0 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-orange-400 text-white shadow-xl">
                    <CardContent className="flex flex-col gap-4 p-6">
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-2xl font-semibold">
                                {userProfile.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="text-sm uppercase tracking-wide text-white/80">Logged in as</p>
                                <h3 className="text-3xl font-semibold">{userProfile.name}</h3>
                                <p className="text-sm text-white/80">{userProfile.email}</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 text-sm">
                            {userProfile.current_farm?.name && (
                                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                                    Current Farm: {userProfile.current_farm.name}
                                </Badge>
                            )}
                            {userProfile.roles?.map((role: string) => (
                                <Badge key={role} variant="secondary" className="bg-white/20 text-white border-white/30">
                                    {role}
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Email Verified</CardDescription>
                            <CardTitle className="text-xl">
                                {userProfile.email_verified_at ? 'Yes' : 'Pending'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-gray-500">
                            {userProfile.email_verified_at ? `Since ${formattedDate(userProfile.email_verified_at)}` : 'Awaiting verification'}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Member Since</CardDescription>
                            <CardTitle className="text-xl">
                                {formattedDate(userProfile.created_at)}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-gray-500">Account creation date</CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Last Updated</CardDescription>
                            <CardTitle className="text-xl">
                                {formattedDate(userProfile.updated_at)}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-gray-500">Profile changes timestamp</CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Assigned Farms</CardDescription>
                            <CardTitle className="text-3xl">{userProfile.farms?.length ?? 0}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-gray-500">Farms linked to your account</CardContent>
                    </Card>
                </div>

                {userProfile.permissions && userProfile.permissions.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Permissions</CardTitle>
                            <CardDescription>Capabilities granted to the current user</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-2">
                            {userProfile.permissions.map((permission: string) => (
                                <Badge key={permission} variant="outline">
                                    {permission}
                                </Badge>
                            ))}
                        </CardContent>
                    </Card>
                )}

                {userProfile.farms && userProfile.farms.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Farm Access</CardTitle>
                            <CardDescription>All farms linked to your account</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                            {userProfile.farms.map((farm: { id: number; name: string; location?: string | null }) => (
                                <div key={farm.id} className="rounded-lg border p-3">
                                    <p className="font-semibold text-gray-900">{farm.name}</p>
                                    <p className="text-sm text-gray-500">
                                        {farm.location || 'Location not specified'}
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                {userProfile.staff && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Staff Assignment</CardTitle>
                            <CardDescription>Details from staff registry (linked via user_id)</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employee ID</p>
                                <p className="text-lg font-semibold">{userProfile.staff.employee_id || '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employment Type</p>
                                <p className="text-lg capitalize">{userProfile.staff.employment_type || '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <Badge variant={userProfile.staff.status === 'active' ? 'secondary' : 'outline'}>
                                    {userProfile.staff.status || '—'}
                                </Badge>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Position</p>
                                <p className="text-lg">{userProfile.staff.position || '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Department</p>
                                <p className="text-lg">{userProfile.staff.department || '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Hire Date</p>
                                <p className="text-lg">{formattedDate(userProfile.staff.hire_date)}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Payroll</p>
                                <p className="text-lg">
                                    {userProfile.staff.currency || 'USD'}{' '}
                                    {userProfile.staff.wage_amount
                                        ? userProfile.staff.wage_amount.toLocaleString(undefined, { maximumFractionDigits: 2 })
                                        : '0.00'}{' '}
                                    <span className="text-sm text-gray-500">({userProfile.staff.wage_type})</span>
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Staff Email</p>
                                <p className="text-lg">{userProfile.staff.email || '—'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Contact Number</p>
                                <p className="text-lg">{userProfile.staff.phone || '—'}</p>
                            </div>
                            {userProfile.staff.farm && (
                                <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground">Assigned Farm</p>
                                    <p className="text-lg font-semibold">{userProfile.staff.farm.name}</p>
                                    <p className="text-sm text-gray-500">{userProfile.staff.farm.location || 'Location not specified'}</p>
                                </div>
                            )}
                            {userProfile.staff.notes && (
                                <div className="md:col-span-3">
                                    <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                    <p className="text-gray-700">{userProfile.staff.notes}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card className="shadow-sm">
                        <CardHeader>
                            <CardTitle>Profile Information</CardTitle>
                            <CardDescription>Update your personal details</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <UpdateProfileInformationForm
                                mustVerifyEmail={mustVerifyEmail}
                                status={status}
                                className="w-full"
                            />
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader>
                            <CardTitle>Security</CardTitle>
                            <CardDescription>Keep your account secure with a strong password</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <UpdatePasswordForm className="w-full" />
                        </CardContent>
                    </Card>
                </div>

                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle>Danger Zone</CardTitle>
                        <CardDescription>Delete your account and remove associated data</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <DeleteUserForm className="w-full" />
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
