import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Separator } from '@/Components/ui/separator';
import { ArrowLeft, Edit, Building2, Phone, Mail, Globe, Calendar, Users } from 'lucide-react';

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
    additional_info?: Record<string, any>;
}

interface Props {
    profile: CompanyProfile;
}

export default function Show({ profile }: Props) {
    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/company-profiles">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                {profile.company_name}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Company Profile
                            </p>
                        </div>
                    </div>
                    <Link href={`/company-profiles/${profile.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Company: ${profile.company_name}`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Company Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building2 className="h-5 w-5" />
                                Company Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Company Name</p>
                                <p className="text-base font-semibold">{profile.company_name}</p>
                            </div>
                            {profile.registration_number && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Registration Number</p>
                                        <p className="text-base">{profile.registration_number}</p>
                                    </div>
                                </>
                            )}
                            {profile.tax_id && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Tax ID</p>
                                        <p className="text-base">{profile.tax_id}</p>
                                    </div>
                                </>
                            )}
                            {profile.industry && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Industry</p>
                                        <p className="text-base">{profile.industry}</p>
                                    </div>
                                </>
                            )}
                            {profile.number_of_employees && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Users className="h-4 w-4" />
                                            Number of Employees
                                        </p>
                                        <p className="text-base">{profile.number_of_employees}</p>
                                    </div>
                                </>
                            )}
                            {profile.established_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Established Date
                                        </p>
                                        <p className="text-base">
                                            {new Date(profile.established_date).toLocaleDateString('en-US', {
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

                    {/* Contact Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Contact Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {profile.address && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Address</p>
                                    <p className="text-base whitespace-pre-wrap">{profile.address}</p>
                                </div>
                            )}
                            {profile.phone && (
                                <>
                                    {profile.address && <Separator />}
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Phone className="h-4 w-4" />
                                            Phone
                                        </p>
                                        <p className="text-base">{profile.phone}</p>
                                    </div>
                                </>
                            )}
                            {profile.email && (
                                <>
                                    {(profile.address || profile.phone) && <Separator />}
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Mail className="h-4 w-4" />
                                            Email
                                        </p>
                                        <p className="text-base">{profile.email}</p>
                                    </div>
                                </>
                            )}
                            {profile.website && (
                                <>
                                    {(profile.address || profile.phone || profile.email) && <Separator />}
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Globe className="h-4 w-4" />
                                            Website
                                        </p>
                                        <a
                                            href={profile.website}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-base text-blue-600 hover:underline"
                                        >
                                            {profile.website}
                                        </a>
                                    </div>
                                </>
                            )}
                            {!profile.address && !profile.phone && !profile.email && !profile.website && (
                                <p className="text-muted-foreground">No contact information available.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {profile.description && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Description</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-base whitespace-pre-wrap">{profile.description}</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

