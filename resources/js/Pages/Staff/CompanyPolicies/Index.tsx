import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import { Plus, Eye, Edit, Trash2, Filter, FileText } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface CompanyPolicy {
    id: number;
    title: string;
    description?: string;
    category: string;
    status: string;
    version: number;
    effective_date?: string;
    expiry_date?: string;
}

interface Props {
    policies: PaginatedData<CompanyPolicy>;
    noFarm?: boolean;
    filters?: {
        status?: string;
        category?: string;
    };
}

export default function Index({ policies, noFarm = false, filters = {} }: Props) {
    const [localFilters, setLocalFilters] = useState({
        status: filters.status || '',
        category: filters.category || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this company policy?')) {
            router.delete(`/company-policies/${id}`);
        }
    };

    const applyFilters = () => {
        router.get('/company-policies', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'draft': 'bg-gray-100 text-gray-800',
            'active': 'bg-green-100 text-green-800',
            'archived': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.toUpperCase()}
            </Badge>
        );
    };

    const getCategoryBadge = (category: string) => {
        const variants: Record<string, string> = {
            'hr': 'bg-blue-100 text-blue-800',
            'safety': 'bg-red-100 text-red-800',
            'code_of_conduct': 'bg-purple-100 text-purple-800',
            'it': 'bg-indigo-100 text-indigo-800',
            'financial': 'bg-green-100 text-green-800',
            'other': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[category] || 'bg-gray-100 text-gray-800'}>
                {category.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Company Policies" />
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">Please select a farm to view company policies.</p>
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
                            Company Policies
                        </h2>
                    </div>
                    <Link href="/company-policies/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            New Policy
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Company Policies" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-5 w-5" />
                            Filters
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="text-sm font-medium mb-2 block">Status</label>
                                <Select
                                    value={localFilters.status}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, status: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="archived">Archived</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-2 block">Category</label>
                                <Select
                                    value={localFilters.category}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, category: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Categories" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Categories</SelectItem>
                                        <SelectItem value="hr">HR</SelectItem>
                                        <SelectItem value="safety">Safety</SelectItem>
                                        <SelectItem value="code_of_conduct">Code of Conduct</SelectItem>
                                        <SelectItem value="it">IT</SelectItem>
                                        <SelectItem value="financial">Financial</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-end gap-2">
                                <Button onClick={applyFilters} className="flex-1">
                                    Apply
                                </Button>
                                <Button onClick={() => {
                                    setLocalFilters({ status: '', category: '' });
                                    router.get('/company-policies', {}, { preserveScroll: true, preserveState: true });
                                }} variant="outline">
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Policies Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Company Policies
                        </CardTitle>
                        <CardDescription>Manage company policies and procedures</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Version</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Effective Date</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {policies.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No policies found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    policies.data.map((policy) => (
                                        <TableRow key={policy.id}>
                                            <TableCell className="font-medium">{policy.title}</TableCell>
                                            <TableCell>{getCategoryBadge(policy.category)}</TableCell>
                                            <TableCell>v{policy.version}</TableCell>
                                            <TableCell>{getStatusBadge(policy.status)}</TableCell>
                                            <TableCell>
                                                {policy.effective_date
                                                    ? new Date(policy.effective_date).toLocaleDateString()
                                                    : '-'}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/company-policies/${policy.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/company-policies/${policy.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(policy.id)}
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
                        {policies.links && policies.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {policies.from} to {policies.to} of {policies.total} results
                                </div>
                                <div className="flex gap-2">
                                    {policies.links.map((link, idx) => (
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

