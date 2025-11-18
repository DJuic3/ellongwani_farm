import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Shield, ShieldCheck } from 'lucide-react';

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
    permissions: Permission[];
}

interface Stats {
    total_roles: number;
    roles_with_permissions: number;
}

interface Props {
    roles: Role[];
    stats?: Stats;
}

export default function Index({ roles, stats }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this role?')) {
            router.delete(`/roles/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Administration</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Roles
                        </h2>
                    </div>
                    <Link href="/roles/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Role
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Roles" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Stats Cards */}
                {stats && (
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card className="border-0 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white shadow-lg">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-blue-100">Total Roles</CardDescription>
                                <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                    <Shield className="h-6 w-6" />
                                    {stats.total_roles || 0}
                                </CardTitle>
                            </CardHeader>
                        </Card>

                        <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-emerald-100">With Permissions</CardDescription>
                                <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                    <ShieldCheck className="h-6 w-6" />
                                    {stats.roles_with_permissions || 0}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                    </div>
                )}

                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Roles Management</CardTitle>
                        <CardDescription>
                            Manage user roles and their permissions
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Permissions</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {roles.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                                            No roles found. Create your first role to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    roles.map((role) => (
                                        <TableRow key={role.id}>
                                            <TableCell className="font-medium">{role.name}</TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1">
                                                    {role.permissions.length === 0 ? (
                                                        <span className="text-sm text-muted-foreground">No permissions</span>
                                                    ) : (
                                                        role.permissions.slice(0, 3).map((permission) => (
                                                            <span
                                                                key={permission.id}
                                                                className="px-2 py-1 text-xs bg-primary/10 text-primary rounded"
                                                            >
                                                                {permission.name}
                                                            </span>
                                                        ))
                                                    )}
                                                    {role.permissions.length > 3 && (
                                                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                                                            +{role.permissions.length - 3} more
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/roles/${role.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/roles/${role.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(role.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-red-600" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
