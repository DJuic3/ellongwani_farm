import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Textarea } from '@/Components/ui/textarea';
import { ArrowLeft } from 'lucide-react';

interface CompanyProfile {
    id: number;
    company_name: string;
    registration_number?: string;
    tax_id?: string;
    address?: string;
    phone?: string;
    email?: string;
    website?: string;
    description?: string;
    established_date?: string;
    industry?: string;
    number_of_employees?: number;
}

interface Props {
    profile: CompanyProfile;
}

export default function Edit({ profile }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        company_name: profile.company_name,
        registration_number: profile.registration_number || '',
        tax_id: profile.tax_id || '',
        address: profile.address || '',
        phone: profile.phone || '',
        email: profile.email || '',
        website: profile.website || '',
        description: profile.description || '',
        established_date: profile.established_date || '',
        industry: profile.industry || '',
        number_of_employees: profile.number_of_employees?.toString() || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = {
            ...data,
            number_of_employees: data.number_of_employees ? parseInt(data.number_of_employees) : null,
        };
        put(`/company-profiles/${profile.id}`, {
            data: formData,
        });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/company-profiles/${profile.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Edit Company Profile
                    </h2>
                </div>
            }
        >
            <Head title="Edit Company Profile" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="max-w-3xl mx-auto">
                    <CardHeader>
                        <CardTitle>Update Company Profile</CardTitle>
                        <CardDescription>{profile.company_name}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <Label htmlFor="company_name">Company Name *</Label>
                                <Input
                                    id="company_name"
                                    value={data.company_name}
                                    onChange={(e) => setData('company_name', e.target.value)}
                                />
                                {errors.company_name && (
                                    <p className="text-sm text-red-600 mt-1">{errors.company_name}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="registration_number">Registration Number</Label>
                                    <Input
                                        id="registration_number"
                                        value={data.registration_number}
                                        onChange={(e) => setData('registration_number', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="tax_id">Tax ID</Label>
                                    <Input
                                        id="tax_id"
                                        value={data.tax_id}
                                        onChange={(e) => setData('tax_id', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="address">Address</Label>
                                <Textarea
                                    id="address"
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="website">Website</Label>
                                <Input
                                    id="website"
                                    type="url"
                                    value={data.website}
                                    onChange={(e) => setData('website', e.target.value)}
                                />
                            </div>

                            <div>
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    rows={4}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="established_date">Established Date</Label>
                                    <Input
                                        id="established_date"
                                        type="date"
                                        value={data.established_date}
                                        onChange={(e) => setData('established_date', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="industry">Industry</Label>
                                    <Input
                                        id="industry"
                                        value={data.industry}
                                        onChange={(e) => setData('industry', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="number_of_employees">Number of Employees</Label>
                                <Input
                                    id="number_of_employees"
                                    type="number"
                                    min="0"
                                    value={data.number_of_employees}
                                    onChange={(e) => setData('number_of_employees', e.target.value)}
                                />
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href={`/company-profiles/${profile.id}`}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Updating...' : 'Update Company Profile'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

