import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { ArrowLeft, Upload } from 'lucide-react';

interface EmployeeDocument {
    id: number;
    staff_id: number;
    title: string;
    description?: string;
    document_type: string;
    issue_date?: string;
    expiry_date?: string;
    status: string;
    version: number;
}

interface Props {
    document: EmployeeDocument;
}

export default function Edit({ document }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        title: document.title,
        description: document.description || '',
        document_type: document.document_type,
        file: null as File | null,
        issue_date: document.issue_date || '',
        expiry_date: document.expiry_date || '',
        status: document.status,
        version: document.version,
        _method: 'PUT',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/employee-documents/${document.id}`, {
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/employee-documents/${document.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Edit Employee Document
                    </h2>
                </div>
            }
        >
            <Head title="Edit Employee Document" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle>Update Employee Document</CardTitle>
                        <CardDescription>{document.title}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <Label htmlFor="title">Title *</Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                />
                                {errors.title && (
                                    <p className="text-sm text-red-600 mt-1">{errors.title}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="document_type">Document Type *</Label>
                                    <Select
                                        value={data.document_type}
                                        onValueChange={(value) => setData('document_type', value)}
                                    >
                                        <SelectTrigger id="document_type">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="id">ID</SelectItem>
                                            <SelectItem value="certificate">Certificate</SelectItem>
                                            <SelectItem value="contract">Contract</SelectItem>
                                            <SelectItem value="performance_review">Performance Review</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label htmlFor="status">Status *</Label>
                                    <Select
                                        value={data.status}
                                        onValueChange={(value) => setData('status', value)}
                                    >
                                        <SelectTrigger id="status">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="expired">Expired</SelectItem>
                                            <SelectItem value="archived">Archived</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="file">Replace File (Optional - Max 10MB)</Label>
                                <div className="mt-2">
                                    <Input
                                        id="file"
                                        type="file"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                setData('file', file);
                                            }
                                        }}
                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                    />
                                    {data.file && (
                                        <p className="text-sm text-muted-foreground mt-2">
                                            New file: {data.file.name}
                                        </p>
                                    )}
                                    {!data.file && (
                                        <p className="text-sm text-muted-foreground mt-2">
                                            Leave empty to keep current file
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="issue_date">Issue Date</Label>
                                    <Input
                                        id="issue_date"
                                        type="date"
                                        value={data.issue_date}
                                        onChange={(e) => setData('issue_date', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="expiry_date">Expiry Date</Label>
                                    <Input
                                        id="expiry_date"
                                        type="date"
                                        value={data.expiry_date}
                                        onChange={(e) => setData('expiry_date', e.target.value)}
                                        min={data.issue_date}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="version">Version</Label>
                                <Input
                                    id="version"
                                    type="number"
                                    min="1"
                                    value={data.version}
                                    onChange={(e) => setData('version', parseInt(e.target.value) || 1)}
                                />
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href={`/employee-documents/${document.id}`}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    <Upload className="h-4 w-4 mr-2" />
                                    {processing ? 'Updating...' : 'Update Document'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

