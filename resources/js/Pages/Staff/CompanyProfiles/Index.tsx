import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Building2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface CompanyProfile {
    id: number;
    company_name: string;
    registration_number?: string;
    tax_id?: string;
    phone?: string;
    email?: string;
    website?: string;
    industry?: string;
    number_of_employees?: number;
}

interface Props {
    profiles: PaginatedData<CompanyProfile>;
    noFarm?: boolean;
}

export default function Index({ profiles, noFarm = false }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this company profile?')) {
            router.delete(`/company-profiles/${id}`);
        }
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Company Profiles" />
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">Please select a farm to view company profiles.</p>
                    </CardContent>
                </Card>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">HR Management</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Company Profiles
                        </h2>
                    </div>
                    <Link href="/company-profiles/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            New Profile
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Company Profiles" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Building2 className="h-5 w-5" />
                            Company Profiles
                        </CardTitle>
                        <CardDescription>Manage company information and profiles</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Company Name</TableHead>
                                    <TableHead>Registration Number</TableHead>
                                    <TableHead>Industry</TableHead>
                                    <TableHead>Employees</TableHead>
                                    <TableHead>Contact</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {profiles.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No company profiles found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    profiles.data.map((profile) => (
                                        <TableRow key={profile.id}>
                                            <TableCell className="font-medium">{profile.company_name}</TableCell>
                                            <TableCell>{profile.registration_number || '-'}</TableCell>
                                            <TableCell>{profile.industry || '-'}</TableCell>
                                            <TableCell>{profile.number_of_employees || '-'}</TableCell>
                                            <TableCell>
                                                {profile.email || profile.phone || '-'}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/company-profiles/${profile.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/company-profiles/${profile.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(profile.id)}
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

                        {/* Pagination */}
                        {profiles.links && profiles.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {profiles.from} to {profiles.to} of {profiles.total} results
                                </div>
                                <div className="flex gap-2">
                                    {profiles.links.map((link, idx) => (
                                        <Button
                                            key={idx}
                                            variant={link.active ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => link.url && router.get(link.url)}
                                            disabled={!link.url}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

