import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { ArrowLeft, Edit, FileText, Calendar, Download, User, Tag } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface EmployeeDocument {
    id: number;
    staff_id: number;
    title: string;
    description?: string;
    document_type: string;
    file_name: string;
    file_path: string;
    file_size?: number;
    mime_type?: string;
    version: number;
    issue_date?: string;
    expiry_date?: string;
    status: string;
    staff?: Staff;
}

interface Props {
    document: EmployeeDocument;
}

export default function Show({ document }: Props) {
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
            'id': 'bg-blue-100 text-blue-800',
            'certificate': 'bg-purple-100 text-purple-800',
            'contract': 'bg-green-100 text-green-800',
            'performance_review': 'bg-yellow-100 text-yellow-800',
            'other': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[type] || 'bg-gray-100 text-gray-800'}>
                {type.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    const downloadUrl = `/storage/${document.file_path}`;

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/employee-documents">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                {document.title}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {document.staff
                                    ? `${document.staff.first_name} ${document.staff.last_name}`
                                    : 'Employee Document'}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <a href={downloadUrl} download>
                            <Button variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                Download
                            </Button>
                        </a>
                        <Link href={`/employee-documents/${document.id}/edit`}>
                            <Button>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Button>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Document: ${document.title}`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Document Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Document Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employee</p>
                                <p className="text-base font-semibold">
                                    {document.staff
                                        ? `${document.staff.first_name} ${document.staff.last_name} (${document.staff.employee_id})`
                                        : 'N/A'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Title</p>
                                <p className="text-base font-semibold">{document.title}</p>
                            </div>
                            {document.description && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Description</p>
                                        <p className="text-base whitespace-pre-wrap">{document.description}</p>
                                    </div>
                                </>
                            )}
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Document Type</p>
                                <div className="mt-1">{getDocumentTypeBadge(document.document_type)}</div>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Tag className="h-4 w-4" />
                                    Version
                                </p>
                                <p className="text-base">v{document.version}</p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <div className="mt-1">{getStatusBadge(document.status)}</div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* File Details & Dates */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                File Details & Dates
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">File Name</p>
                                <p className="text-base">{document.file_name}</p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">File Size</p>
                                <p className="text-base">{formatFileSize(document.file_size)}</p>
                            </div>
                            {document.mime_type && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">File Type</p>
                                        <p className="text-base">{document.mime_type}</p>
                                    </div>
                                </>
                            )}
                            {document.issue_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Issue Date</p>
                                        <p className="text-base">
                                            {new Date(document.issue_date).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </>
                            )}
                            {document.expiry_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Expiry Date</p>
                                        <p className="text-base">
                                            {new Date(document.expiry_date).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

