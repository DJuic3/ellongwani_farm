import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Mail, Phone, MapPin } from 'lucide-react';

interface Supplier {
    id: number;
    name: string;
    contact_person: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
    products_services: string;
    payment_terms: string;
    tax_id: string;
    notes: string;
    is_active: boolean;
}

interface Props {
    supplier: Supplier;
}

export default function Show({ supplier }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/suppliers">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {supplier.name}
                        </h2>
                    </div>
                    <Link href={`/suppliers/${supplier.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Supplier: ${supplier.name}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Supplier Details</CardTitle>
                    <CardDescription>Information about the supplier</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Supplier Name</p>
                            <p className="text-lg font-semibold">{supplier.name}</p>
                        </div>
                        {supplier.contact_person && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Contact Person</p>
                                <p className="text-lg">{supplier.contact_person}</p>
                            </div>
                        )}
                        {supplier.email && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Mail className="h-4 w-4" />
                                    Email
                                </p>
                                <p className="text-lg">{supplier.email}</p>
                            </div>
                        )}
                        {supplier.phone && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Phone className="h-4 w-4" />
                                    Phone
                                </p>
                                <p className="text-lg">{supplier.phone}</p>
                            </div>
                        )}
                        {(supplier.address || supplier.city || supplier.state) && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <MapPin className="h-4 w-4" />
                                    Address
                                </p>
                                <p className="text-lg">
                                    {[supplier.address, supplier.city, supplier.state, supplier.country, supplier.postal_code]
                                        .filter(Boolean)
                                        .join(', ')}
                                </p>
                            </div>
                        )}
                        {supplier.products_services && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Products/Services</p>
                                <p className="text-lg">{supplier.products_services}</p>
                            </div>
                        )}
                        {supplier.payment_terms && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Payment Terms</p>
                                <p className="text-lg">{supplier.payment_terms}</p>
                            </div>
                        )}
                        {supplier.tax_id && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Tax ID</p>
                                <p className="text-lg">{supplier.tax_id}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                supplier.is_active 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {supplier.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                        {supplier.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{supplier.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

