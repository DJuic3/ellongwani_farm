import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Key } from 'lucide-react';

interface Permission {
    id: number;
    name: string;
}

interface Stats {
    total_permissions: number;
}

interface Props {
    permissions: Permission[];
    stats?: Stats;
}

export default function Index({ permissions, stats }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this permission?')) {
            router.delete(`/permissions/${id}`);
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
                            Permissions
                        </h2>
                    </div>
                    <Link href="/permissions/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Permission
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Permissions" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Stats Cards */}
                {stats && (
                    <div className="grid gap-4 md:grid-cols-1">
                        <Card className="border-0 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white shadow-lg">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-blue-100">Total Permissions</CardDescription>
                                <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                    <Key className="h-6 w-6" />
                                    {stats.total_permissions || 0}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                    </div>
                )}

                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Permissions Management</CardTitle>
                        <CardDescription>
                            Manage system permissions
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {permissions.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={2} className="text-center py-8 text-muted-foreground">
                                            No permissions found. Create your first permission to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    permissions.map((permission) => (
                                        <TableRow key={permission.id}>
                                            <TableCell className="font-medium">{permission.name}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/permissions/${permission.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/permissions/${permission.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(permission.id)}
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
