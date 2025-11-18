import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
    permissions: Permission[];
}

interface Props {
    role: Role;
}

export default function Show({ role }: Props) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this role?')) {
            router.delete(`/roles/${role.id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/roles">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Role Details
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/roles/${role.id}/edit`}>
                            <Button>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Button>
                        </Link>
                        <Button variant="destructive" onClick={handleDelete}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Role: ${role.name}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>{role.name}</CardTitle>
                    <CardDescription>
                        Role information and assigned permissions
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">Role Name</h3>
                        <p className="text-lg font-semibold">{role.name}</p>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-3">Permissions</h3>
                        {role.permissions.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No permissions assigned</p>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                {role.permissions.map((permission) => (
                                    <span
                                        key={permission.id}
                                        className="px-3 py-1 text-sm bg-primary/10 text-primary rounded-full"
                                    >
                                        {permission.name}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

