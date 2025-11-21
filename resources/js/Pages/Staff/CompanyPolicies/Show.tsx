import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { ArrowLeft, Edit, FileText, Calendar, Tag } from 'lucide-react';

interface CompanyPolicy {
    id: number;
    title: string;
    description?: string;
    content: string;
    category: string;
    status: string;
    version: number;
    effective_date?: string;
    expiry_date?: string;
    approved_at?: string;
}

interface Props {
    policy: CompanyPolicy;
}

export default function Show({ policy }: Props) {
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

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/company-policies">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                {policy.title}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Company Policy
                            </p>
                        </div>
                    </div>
                    <Link href={`/company-policies/${policy.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Policy: ${policy.title}`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Policy Metadata */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Policy Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Category</p>
                            <div className="mt-1">{getCategoryBadge(policy.category)}</div>
                        </div>
                        <Separator />
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <div className="mt-1">{getStatusBadge(policy.status)}</div>
                        </div>
                        <Separator />
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Tag className="h-4 w-4" />
                                Version
                            </p>
                            <p className="text-base">v{policy.version}</p>
                        </div>
                        {policy.effective_date && (
                            <>
                                <Separator />
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        Effective Date
                                    </p>
                                    <p className="text-base">
                                        {new Date(policy.effective_date).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </>
                        )}
                        {policy.expiry_date && (
                            <>
                                <Separator />
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Expiry Date</p>
                                    <p className="text-base">
                                        {new Date(policy.expiry_date).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </>
                        )}
                        {policy.approved_at && (
                            <>
                                <Separator />
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Approved At</p>
                                    <p className="text-base">
                                        {new Date(policy.approved_at).toLocaleDateString()}
                                    </p>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Policy Content */}
                {policy.description && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Description</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-base whitespace-pre-wrap">{policy.description}</p>
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle>Policy Content</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="prose max-w-none">
                            <p className="text-base whitespace-pre-wrap">{policy.content}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

