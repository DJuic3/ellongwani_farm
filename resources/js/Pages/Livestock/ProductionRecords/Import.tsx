import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft, Upload } from 'lucide-react';

interface Animal {
    id: number;
    animal_id: string;
    name: string;
    quantity: number;
}

interface Props {
    animals: Animal[];
}

export default function Import({ animals }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        file: null as File | null,
        animal_id: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('production-records.import.process'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={route('production-records.egg-log')}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">Import Egg / Mortality Log</h2>
                </div>
            }
        >
            <Head title="Import Egg / Mortality Log" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <div className="max-w-4xl space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Excel/CSV format</CardTitle>
                            <CardDescription>Required column: `date`. For egg logs include `production` or `total_eggs_collected`. For mortality logs include `opening_stock`, `mortality`, `closing_balance`.</CardDescription>
                        </CardHeader>
                        <CardContent className="text-sm space-y-2">
                            <p>Optional columns: `opening_stock`, `mortality`, `closing_balance`, `remarks`, `breakages`, `signature`.</p>
                            <p>
                                If a row has the same date as the row above, you can put <code>ditto</code> (or <code>"</code>) in the date column.
                            </p>
                            <p>Example header:</p>
                            <code className="block rounded bg-muted p-2">
                                date,opening_stock,mortality,closing_balance,production,breakages,total_eggs_collected,remarks,signature
                            </code>
                            <code className="block rounded bg-muted p-2">
                                01/03/26,925,2,923,671,12,683,Prolapse,Kosani
                            </code>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Upload file</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label>Flock / Animal (optional)</Label>
                                    <Select
                                        value={data.animal_id || 'auto'}
                                        onValueChange={(value) => setData('animal_id', value === 'auto' ? '' : value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Auto-select/create Egg Production Batch if not selected" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="auto">Auto (recommended)</SelectItem>
                                            {animals.map((animal) => (
                                                <SelectItem key={animal.id} value={String(animal.id)}>
                                                    {animal.name || animal.animal_id} (Qty: {animal.quantity})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.animal_id && <p className="text-sm text-red-600">{errors.animal_id}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="file">Excel/CSV File *</Label>
                                    <Input
                                        id="file"
                                        type="file"
                                        accept=".csv,text/csv,.xlsx,.xls"
                                        onChange={(e) => setData('file', e.target.files?.[0] || null)}
                                        required
                                    />
                                    {errors.file && <p className="text-sm text-red-600">{errors.file}</p>}
                                </div>

                                <div className="flex justify-end gap-3">
                                    <Link href={route('production-records.egg-log')}>
                                        <Button type="button" variant="outline">Cancel</Button>
                                    </Link>
                                    <Button type="submit" disabled={processing || !data.file}>
                                        <Upload className="h-4 w-4 mr-2" />
                                        {processing ? 'Importing...' : 'Import File'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
