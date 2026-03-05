import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';

interface EntryLine {
    id: number;
    line_description?: string | null;
    debit_amount: number;
    credit_amount: number;
    currency: string;
    debit_usd: number;
    credit_usd: number;
    financial_account: {
        id: number;
        account_name: string;
    };
}

interface Entry {
    id: number;
    entry_date: string;
    reference_number?: string | null;
    description: string;
    status: 'draft' | 'posted';
    lines: EntryLine[];
    recorded_by?: { id: number; name: string } | null;
}

interface Props {
    entry: Entry;
}

export default function Show({ entry }: Props) {
    const totalDebitsUsd = entry.lines.reduce((sum, line) => sum + Number(line.debit_usd || 0), 0);
    const totalCreditsUsd = entry.lines.reduce((sum, line) => sum + Number(line.credit_usd || 0), 0);

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">Journal Entry #{entry.id}</h2>
                    </div>
                    <Link href="/journal-entries">
                        <Button type="button" variant="outline">Back to Entries</Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Journal Entry #${entry.id}`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <Card>
                    <CardHeader>
                        <CardTitle>{entry.description}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                        <p><span className="font-medium">Date:</span> {new Date(entry.entry_date).toLocaleDateString()}</p>
                        <p><span className="font-medium">Reference:</span> {entry.reference_number || '-'}</p>
                        <p><span className="font-medium">Status:</span> {entry.status}</p>
                        <p><span className="font-medium">Recorded By:</span> {entry.recorded_by?.name || '-'}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Lines</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Account</TableHead>
                                    <TableHead>Currency</TableHead>
                                    <TableHead>Debit</TableHead>
                                    <TableHead>Credit</TableHead>
                                    <TableHead>Debit (USD)</TableHead>
                                    <TableHead>Credit (USD)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {entry.lines.map((line) => (
                                    <TableRow key={line.id}>
                                        <TableCell>{line.financial_account.account_name}</TableCell>
                                        <TableCell>{line.currency}</TableCell>
                                        <TableCell>{Number(line.debit_amount || 0).toFixed(2)}</TableCell>
                                        <TableCell>{Number(line.credit_amount || 0).toFixed(2)}</TableCell>
                                        <TableCell>{Number(line.debit_usd || 0).toFixed(2)}</TableCell>
                                        <TableCell>{Number(line.credit_usd || 0).toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                                <TableRow>
                                    <TableCell colSpan={4} className="text-right font-semibold">Totals (USD)</TableCell>
                                    <TableCell className="font-semibold">{totalDebitsUsd.toFixed(2)}</TableCell>
                                    <TableCell className="font-semibold">{totalCreditsUsd.toFixed(2)}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
