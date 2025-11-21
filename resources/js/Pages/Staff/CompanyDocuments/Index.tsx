import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import { Plus, Eye, Edit, Trash2, Filter, FileText, Download } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface CompanyDocument {
    id: number;
    title: string;
    document_type: string;
    file_name: string;
    file_size?: number;
    issue_date?: string;
    expiry_date?: string;
    status: string;
}

interface Props {
    documents: PaginatedData<CompanyDocument>;
    noFarm?: boolean;
    filters?: {
        status?: string;
        document_type?: string;
    };
}

export default function Index({ documents, noFarm = false, filters = {} }: Props) {
    const [localFilters, setLocalFilters] = useState({
        status: filters.status || '',
        document_type: filters.document_type || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this company document?')) {
            router.delete(`/company-documents/${id}`);
        }
    };

    const applyFilters = () => {
        router.get('/company-documents', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const formatFileSize = (bytes?: number) => {
        if (!bytes) return '-';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'active': 'bg-green-100 text-green-800',
            'expired': 'bg-red-100 text-red-800',
            'archived': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.toUpperCase()}
            </Badge>
        );
    };

    const getDocumentTypeBadge = (type: string) => {
        const variants: Record<string, string> = {
            'contract': 'bg-blue-100 text-blue-800',
            'license': 'bg-green-100 text-green-800',
            'certificate': 'bg-purple-100 text-purple-800',
            'insurance': 'bg-yellow-100 text-yellow-800',
            'legal': 'bg-red-100 text-red-800',
            'other': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[type] || 'bg-gray-100 text-gray-800'}>
                {type.toUpperCase()}
            </Badge>
        );
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Company Documents" />
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">Please select a farm to view company documents.</p>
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
                            Company Documents
                        </h2>
                    </div>
                    <Link href="/company-documents/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Upload Document
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Company Documents" />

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
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="expired">Expired</SelectItem>
                                        <SelectItem value="archived">Archived</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-2 block">Document Type</label>
                                <Select
                                    value={localFilters.document_type}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, document_type: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="contract">Contract</SelectItem>
                                        <SelectItem value="license">License</SelectItem>
                                        <SelectItem value="certificate">Certificate</SelectItem>
                                        <SelectItem value="insurance">Insurance</SelectItem>
                                        <SelectItem value="legal">Legal</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-end gap-2">
                                <Button onClick={applyFilters} className="flex-1">
                                    Apply
                                </Button>
                                <Button onClick={() => {
                                    setLocalFilters({ status: '', document_type: '' });
                                    router.get('/company-documents', {}, { preserveScroll: true, preserveState: true });
                                }} variant="outline">
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Documents Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Company Documents
                        </CardTitle>
                        <CardDescription>Manage company documents and certificates</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>File Name</TableHead>
                                    <TableHead>Size</TableHead>
                                    <TableHead>Issue Date</TableHead>
                                    <TableHead>Expiry Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {documents.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                            No documents found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    documents.data.map((document) => (
                                        <TableRow key={document.id}>
                                            <TableCell className="font-medium">{document.title}</TableCell>
                                            <TableCell>{getDocumentTypeBadge(document.document_type)}</TableCell>
                                            <TableCell className="max-w-xs truncate">{document.file_name}</TableCell>
                                            <TableCell>{formatFileSize(document.file_size)}</TableCell>
                                            <TableCell>
                                                {document.issue_date
                                                    ? new Date(document.issue_date).toLocaleDateString()
                                                    : '-'}
                                            </TableCell>
                                            <TableCell>
                                                {document.expiry_date
                                                    ? new Date(document.expiry_date).toLocaleDateString()
                                                    : '-'}
                                            </TableCell>
                                            <TableCell>{getStatusBadge(document.status)}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/company-documents/${document.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/company-documents/${document.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(document.id)}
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
                        {documents.links && documents.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {documents.from} to {documents.to} of {documents.total} results
                                </div>
                                <div className="flex gap-2">
                                    {documents.links.map((link, idx) => (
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

