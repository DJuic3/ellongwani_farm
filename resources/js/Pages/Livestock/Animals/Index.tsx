import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Animal {
    id: number;
    animal_id: string;
    name: string;
    type: string;
    breed: string;
    gender: string;
    status: string;
    location: string;
    date_of_birth: string;
}

interface Props {
    animals: PaginatedData<Animal>;
    noFarm?: boolean;
}

export default function Index({ animals, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this animal?')) {
            router.delete(`/animals/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Animals
                    </h2>
                    <Link href="/animals/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Animal
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Animals" />

            {noFarm ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Please select a farm to view animals.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Livestock Management</CardTitle>
                        <CardDescription>
                            Manage your farm animals and track their records
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Animal ID</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Breed</TableHead>
                                    <TableHead>Gender</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {animals.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                            No animals found. Create your first animal to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    animals.data.map((animal) => (
                                        <TableRow key={animal.id}>
                                            <TableCell className="font-medium">{animal.animal_id}</TableCell>
                                            <TableCell>{animal.name || '-'}</TableCell>
                                            <TableCell className="capitalize">{animal.type}</TableCell>
                                            <TableCell>{animal.breed || '-'}</TableCell>
                                            <TableCell className="capitalize">{animal.gender || '-'}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs rounded ${
                                                    animal.status === 'active' 
                                                        ? 'bg-green-100 text-green-800' 
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {animal.status}
                                                </span>
                                            </TableCell>
                                            <TableCell>{animal.location || '-'}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/animals/${animal.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/animals/${animal.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => handleDelete(animal.id)}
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

                        {animals.links && animals.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {animals.from} to {animals.to} of {animals.total} animals
                                </div>
                                <div className="flex gap-2">
                                    {animals.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-3 py-2 rounded ${
                                                link.active
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background border hover:bg-accent'
                                            } ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </AuthenticatedLayout>
    );
}

