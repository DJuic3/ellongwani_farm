import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft, Upload } from 'lucide-react';
import { useMemo } from 'react';

interface Animal {
    id: number;
    animal_id: string;
    name: string;
    type: string;
    quantity: number;
}

interface Props {
    animals: Animal[];
}

export default function Create({ animals }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        animal_id: '',
        record_date: new Date().toISOString().split('T')[0],
        production_type: 'milk',
        quantity: '',
        unit: 'liters',
        total_eggs_collected: '',
        breakages: '',
        production: '',
        laying_percentage: '',
        signed_by: '',
        opening_stock: '',
        mortality: '',
        closing_balance: '',
        remarks: '',
        quality_grade: '',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/production-records');
    };

    const {
        data: bulkData,
        setData: setBulkData,
        post: postBulk,
        processing: bulkProcessing,
        errors: bulkErrors,
    } = useForm({
        file: null as File | null,
        animal_id: '',
    });

    const bulkSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        postBulk(route('production-records.import.process'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const selectedAnimal = useMemo(
        () => animals.find((animal) => animal.id.toString() === data.animal_id),
        [animals, data.animal_id]
    );

    const productionValue = Number(data.production || 0);
    const breakagesValue = Number(data.breakages || 0);
    const totalCollected = data.production_type === 'eggs' ? productionValue + breakagesValue : Number(data.quantity || 0);
    const openingStockValue = Number(data.opening_stock || 0);
    const mortalityValue = Number(data.mortality || 0);
    const computedClosingBalance =
        data.production_type === 'eggs' && data.opening_stock !== ''
            ? Math.max(openingStockValue - mortalityValue, 0)
            : Number(data.closing_balance || 0);
    const layingBase =
        data.production_type === 'eggs'
            ? (data.opening_stock !== '' || data.closing_balance !== '' ? computedClosingBalance : (selectedAnimal?.quantity || 0))
            : 0;
    const layingPercent =
        data.production_type === 'eggs' && layingBase > 0
            ? (totalCollected / layingBase) * 100
            : 0;

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/production-records">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Add Production Record
                    </h2>
                </div>
            }
        >
            <Head title="Add Production Record" />
            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full mb-6">
                    <CardHeader>
                        <CardTitle>Bulk Add from Excel/CSV</CardTitle>
                        <CardDescription>
                            Upload `.xlsx`, `.xls`, or `.csv` to add many egg records at once.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={bulkSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                            <div className="space-y-2">
                                <Label>Flock / Animal *</Label>
                                <Select value={bulkData.animal_id} onValueChange={(value) => setBulkData('animal_id', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select animal" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {animals.map((animal) => (
                                            <SelectItem key={animal.id} value={String(animal.id)}>
                                                {animal.name || animal.animal_id}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {bulkErrors.animal_id && <p className="text-sm text-red-600">{bulkErrors.animal_id}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="bulk_file">Import file *</Label>
                                <Input
                                    id="bulk_file"
                                    type="file"
                                    accept=".xlsx,.xls,.csv,text/csv"
                                    onChange={(e) => setBulkData('file', e.target.files?.[0] || null)}
                                    required
                                />
                                {bulkErrors.file && <p className="text-sm text-red-600">{bulkErrors.file}</p>}
                            </div>
                            <div className="flex md:justify-end">
                                <Button type="submit" disabled={bulkProcessing || !bulkData.file || !bulkData.animal_id}>
                                    <Upload className="h-4 w-4 mr-2" />
                                    {bulkProcessing ? 'Importing...' : 'Bulk Add'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Production Record Information</CardTitle>
                        <CardDescription>
                            Record milk, egg, meat, or other production
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="animal_id">Animal *</Label>
                                <Select
                                    value={data.animal_id}
                                    onValueChange={(value) => setData('animal_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select animal" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {animals.map((animal) => (
                                            <SelectItem key={animal.id} value={animal.id.toString()}>
                                                {animal.name || animal.animal_id}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.animal_id && (
                                    <p className="text-sm text-red-600">{errors.animal_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="record_date">Record Date *</Label>
                                <Input
                                    id="record_date"
                                    type="date"
                                    value={data.record_date}
                                    onChange={(e) => setData('record_date', e.target.value)}
                                    required
                                />
                                {errors.record_date && (
                                    <p className="text-sm text-red-600">{errors.record_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="production_type">Production Type *</Label>
                                <Select
                                    value={data.production_type}
                                    onValueChange={(value) => {
                                        setData('production_type', value);
                                        if (value === 'eggs') {
                                            setData('unit', 'pieces');
                                        }
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="milk">Milk</SelectItem>
                                        <SelectItem value="eggs">Eggs</SelectItem>
                                        <SelectItem value="meat">Meat</SelectItem>
                                        <SelectItem value="wool">Wool</SelectItem>
                                        <SelectItem value="honey">Honey</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="quantity">Quantity *</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="quantity"
                                        type="number"
                                        step="0.01"
                                        value={data.production_type === 'eggs' ? totalCollected.toString() : data.quantity}
                                        onChange={(e) => setData('quantity', e.target.value)}
                                        placeholder="0.00"
                                        required={data.production_type !== 'eggs'}
                                        readOnly={data.production_type === 'eggs'}
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.unit}
                                        onValueChange={(value) => setData('unit', value)}
                                    >
                                        <SelectTrigger className="w-32">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="liters">liters</SelectItem>
                                            <SelectItem value="kg">kg</SelectItem>
                                            <SelectItem value="pieces">pieces</SelectItem>
                                            <SelectItem value="dozen">dozen</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                {errors.quantity && (
                                    <p className="text-sm text-red-600">{errors.quantity}</p>
                                )}
                            </div>

                            {data.production_type === 'eggs' && (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="production">Production</Label>
                                        <Input
                                            id="production"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.production}
                                            onChange={(e) => setData('production', e.target.value)}
                                            placeholder="0"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="breakages">Breakages</Label>
                                        <Input
                                            id="breakages"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.breakages}
                                            onChange={(e) => setData('breakages', e.target.value)}
                                            placeholder="0"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="total_eggs_collected">Total Eggs Collected</Label>
                                        <Input
                                            id="total_eggs_collected"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={totalCollected.toString()}
                                            readOnly
                                            placeholder="0"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="laying_percentage">Laying %</Label>
                                        <Input
                                            id="laying_percentage"
                                            type="text"
                                            value={selectedAnimal && selectedAnimal.quantity > 0 ? layingPercent.toFixed(2) : ''}
                                            readOnly
                                            placeholder="auto"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="opening_stock">Opening Stock</Label>
                                        <Input
                                            id="opening_stock"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.opening_stock}
                                            onChange={(e) => setData('opening_stock', e.target.value)}
                                            placeholder="e.g. 925"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="mortality">Mortality</Label>
                                        <Input
                                            id="mortality"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.mortality}
                                            onChange={(e) => setData('mortality', e.target.value)}
                                            placeholder="e.g. 2"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="closing_balance">Closing Balance</Label>
                                        <Input
                                            id="closing_balance"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={(data.opening_stock !== '' || data.mortality !== '') ? computedClosingBalance.toString() : data.closing_balance}
                                            readOnly={data.opening_stock !== ''}
                                            onChange={(e) => setData('closing_balance', e.target.value)}
                                            placeholder="auto from opening - mortality"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="remarks">Remarks</Label>
                                        <Input
                                            id="remarks"
                                            value={data.remarks}
                                            onChange={(e) => setData('remarks', e.target.value)}
                                            placeholder="e.g. Prolapse, Underweight"
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="signed_by">Signature / Recorded By</Label>
                                        <Input
                                            id="signed_by"
                                            value={data.signed_by}
                                            onChange={(e) => setData('signed_by', e.target.value)}
                                            placeholder="Name or signature"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="quality_grade">Quality Grade</Label>
                                <Select
                                    value={data.quality_grade}
                                    onValueChange={(value) => setData('quality_grade', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select grade" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="excellent">Excellent</SelectItem>
                                        <SelectItem value="good">Good</SelectItem>
                                        <SelectItem value="fair">Fair</SelectItem>
                                        <SelectItem value="poor">Poor</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Additional notes..."
                                />
                            </div>
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href="/production-records">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Creating...' : 'Create Production Record'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

