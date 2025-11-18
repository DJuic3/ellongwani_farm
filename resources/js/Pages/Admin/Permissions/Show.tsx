import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';

interface Permission {
    id: number;
    name: string;
}

interface Props {
    permission: Permission;
}

export default function Show({ permission }: Props) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this permission?')) {
            router.delete(`/permissions/${permission.id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/permissions">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Permission Details
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/permissions/${permission.id}/edit`}>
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
            <Head title={`Permission: ${permission.name}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>{permission.name}</CardTitle>
                    <CardDescription>
                        Permission information
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">Permission Name</h3>
                        <p className="text-lg font-semibold">{permission.name}</p>
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

