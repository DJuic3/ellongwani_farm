import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';

interface Supplier {
    id: number;
    name: string;
}

interface Contract {
    id: number;
    contract_number: string;
    title: string;
    description?: string;
    start_date: string;
    end_date?: string;
    status: string;
    contract_type: string;
    total_value?: number;
    currency: string;
    terms_conditions?: string;
    payment_terms?: string;
    renewal_period_months?: number;
    renewal_date?: string;
    notes?: string;
    supplier: Supplier;
}

interface Props {
    contract: Contract;
}

export default function Show({ contract }: Props) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this contract?')) {
            router.delete(`/contracts/${contract.id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/contracts">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {contract.title}
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/contracts/${contract.id}/edit`}>
                            <Button>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Button>
                        </Link>
                        <Button variant="destructive" onClick={handleDelete}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Contract: ${contract.title}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>{contract.title}</CardTitle>
                    <CardDescription>Contract #{contract.contract_number}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Supplier</p>
                            <p className="text-lg font-semibold">{contract.supplier?.name || '-'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <p className="text-lg capitalize">{contract.status}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Contract Type</p>
                            <p className="text-lg capitalize">{contract.contract_type}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Total Value</p>
                            <p className="text-lg">
                                {contract.total_value ? `${contract.currency} ${contract.total_value.toLocaleString()}` : '-'}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Start Date</p>
                            <p className="text-lg">{new Date(contract.start_date).toLocaleDateString()}</p>
                        </div>
                        {contract.end_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">End Date</p>
                                <p className="text-lg">{new Date(contract.end_date).toLocaleDateString()}</p>
                            </div>
                        )}
                    </div>

                    {contract.description && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Description</p>
                            <p className="text-base">{contract.description}</p>
                        </div>
                    )}

                    {contract.terms_conditions && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Terms & Conditions</p>
                            <p className="text-base whitespace-pre-wrap">{contract.terms_conditions}</p>
                        </div>
                    )}

                    {contract.payment_terms && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Payment Terms</p>
                            <p className="text-base">{contract.payment_terms}</p>
                        </div>
                    )}

                    {contract.notes && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                            <p className="text-base">{contract.notes}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

