import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

// Format ID number: 00-0000000-X-00 (e.g., 12-3456789-A-01)
const formatIdNumber = (value: string): string => {
    // Remove all non-alphanumeric characters
    const cleaned = value.replace(/[^0-9A-Za-z]/g, '').toUpperCase();
    
    if (cleaned.length === 0) return '';
    
    // Format: 00-0000000-X-00
    // Pattern: 2 digits, dash, 7 digits, dash, 1 letter, dash, 2 digits (total 12 alnum chars)
    if (cleaned.length <= 2) {
        return cleaned;
    } else if (cleaned.length <= 9) {
        return `${cleaned.slice(0, 2)}-${cleaned.slice(2)}`;
    } else if (cleaned.length <= 10) {
        // 2 digits + 7 digits + 1 letter
        return `${cleaned.slice(0, 2)}-${cleaned.slice(2, 9)}-${cleaned.slice(9)}`;
    } else if (cleaned.length <= 12) {
        // 2 digits + 7 digits + 1 letter + up to 2 trailing digits
        return `${cleaned.slice(0, 2)}-${cleaned.slice(2, 9)}-${cleaned.slice(9, 10)}-${cleaned.slice(10)}`;
    } else {
        // Full format: 00-0000000-X-00
        return `${cleaned.slice(0, 2)}-${cleaned.slice(2, 9)}-${cleaned.slice(9, 10)}-${cleaned.slice(10, 12)}`;
    }
};

interface Position {
    id: number;
    name: string;
    description?: string;
}

interface Department {
    id: number;
    name: string;
    description?: string;
}

interface Farm {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
}

interface Staff {
    id: number;
    farm_id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    address: string;
    date_of_birth: string;
    idnumber?: string;
    hire_date: string;
    employment_type: string;
    position_id?: number;
    department_id?: number;
    wage_type: string;
    wage_amount: number;
    currency: string;
    status: string;
    notes: string;
    user?: {
        id: number;
    };
}

interface Props {
    staff: Staff;
    positions?: Position[];
    departments?: Department[];
    farms?: Farm[];
    roles?: Role[];
    userRole?: Role;
    userFarmIds?: number[];
}

const normalizeDateForInput = (value?: string): string => {
    if (!value) return '';
    return value.includes('T') ? value.split('T')[0] : value;
};

export default function Edit({ staff, positions = [], departments = [], farms = [], roles = [], userRole, userFarmIds = [] }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        farm_id: String(staff.farm_id),
        first_name: staff.first_name,
        last_name: staff.last_name,
        email: staff.email || '',
        phone: staff.phone || '',
        address: staff.address || '',
        date_of_birth: normalizeDateForInput(staff.date_of_birth),
        idnumber: staff.idnumber || '',
        hire_date: normalizeDateForInput(staff.hire_date),
        employment_type: staff.employment_type,
        position_id: staff.position_id ? String(staff.position_id) : '',
        department_id: staff.department_id ? String(staff.department_id) : '',
        wage_type: staff.wage_type,
        wage_amount: staff.wage_amount.toString(),
        currency: staff.currency,
        status: staff.status,
        notes: staff.notes || '',
        create_user_account: !!staff.user,
        role_id: userRole ? String(userRole.id) : '',
        user_farm_ids: (userFarmIds.length ? userFarmIds : [staff.farm_id]).map((id) => String(id)),
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Ensure ID number is properly formatted before submission
        if (data.idnumber) {
            const cleaned = data.idnumber.replace(/[^0-9A-Za-z]/g, '').toUpperCase();
            const formatted = formatIdNumber(cleaned);
            setData('idnumber', formatted);
        }
        
        put(`/staff/${staff.id}`);
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/staff/${staff.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Staff
                    </h2>
                </div>
            }
        >
            <Head title="Edit Staff" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Staff Information</CardTitle>
                    <CardDescription>
                        Update the details for this staff member
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="farm_id">Farm *</Label>
                                <Select
                                    value={data.farm_id}
                                    onValueChange={(value) => setData('farm_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {farms.map((farm) => (
                                            <SelectItem key={farm.id} value={String(farm.id)}>
                                                {farm.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.farm_id && (
                                    <p className="text-sm text-red-600">{errors.farm_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="first_name">First Name *</Label>
                                <Input
                                    id="first_name"
                                    value={data.first_name}
                                    onChange={(e) => setData('first_name', e.target.value)}
                                    required
                                />
                                {errors.first_name && (
                                    <p className="text-sm text-red-600">{errors.first_name}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="last_name">Last Name *</Label>
                                <Input
                                    id="last_name"
                                    value={data.last_name}
                                    onChange={(e) => setData('last_name', e.target.value)}
                                    required
                                />
                                {errors.last_name && (
                                    <p className="text-sm text-red-600">{errors.last_name}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                />
                                {errors.email && (
                                    <p className="text-sm text-red-600">{errors.email}</p>
                                )}
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="checkbox"
                                        id="create_user_account"
                                        checked={data.create_user_account}
                                        onChange={(e) => setData('create_user_account', e.target.checked)}
                                        className="h-4 w-4 rounded border-gray-300"
                                    />
                                    <Label htmlFor="create_user_account" className="font-normal cursor-pointer">
                                        {staff.user ? 'User account exists' : 'Create user account for this staff member'}
                                    </Label>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">
                                    {staff.user 
                                        ? 'A user account exists for this staff member. Uncheck to keep the account but stop managing it here.'
                                        : 'If checked, a user account will be created with the email above. Default password will be "password".'}
                                </p>
                            </div>

                            {data.create_user_account && (
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="role_id">Role</Label>
                                    <Select
                                        value={data.role_id ? String(data.role_id) : undefined}
                                        onValueChange={(value) => setData('role_id', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a role (optional)" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {roles.map((role) => (
                                                <SelectItem key={role.id} value={String(role.id)}>
                                                    {role.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <p className="text-sm text-muted-foreground">
                                        Select a role to assign to the user account. Leave empty if no role assignment is needed.
                                    </p>
                                </div>
                            )}

                            {data.create_user_account && (
                                <div className="space-y-2 md:col-span-2">
                                    <Label>User Account Farm Access</Label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 rounded border p-3">
                                        {farms.map((farm) => {
                                            const checked = data.user_farm_ids.includes(String(farm.id));
                                            return (
                                                <label key={farm.id} className="flex items-center gap-2 text-sm">
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setData('user_farm_ids', [...data.user_farm_ids, String(farm.id)]);
                                                            } else {
                                                                setData('user_farm_ids', data.user_farm_ids.filter((id) => id !== String(farm.id)));
                                                            }
                                                        }}
                                                        className="h-4 w-4 rounded border-gray-300"
                                                    />
                                                    <span>{farm.name}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Select all farms this staff user's account can access.
                                    </p>
                                    {errors.user_farm_ids && (
                                        <p className="text-sm text-red-600">{errors.user_farm_ids}</p>
                                    )}
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone</Label>
                                <Input
                                    id="phone"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                />
                                {errors.phone && (
                                    <p className="text-sm text-red-600">{errors.phone}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="idnumber">ID Number *</Label>
                                <Input
                                    id="idnumber"
                                    value={data.idnumber}
                                    onChange={(e) => {
                                        const value = e.target.value.replace(/[^0-9A-Za-z]/g, ''); // Remove all non-alphanumeric
                                        const formatted = formatIdNumber(value);
                                        setData('idnumber', formatted);
                                    }}
                                    placeholder="00-0000000-X-00"
                                    required
                                    maxLength={15}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Format: 00-0000000-X-00 (e.g., 12-3456789-A-01)
                                </p>
                                {errors.idnumber && (
                                    <p className="text-sm text-red-600">{errors.idnumber}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="hire_date">Hire Date *</Label>
                                <Input
                                    id="hire_date"
                                    type="date"
                                    value={data.hire_date}
                                    onChange={(e) => setData('hire_date', e.target.value)}
                                    required
                                />
                                {errors.hire_date && (
                                    <p className="text-sm text-red-600">{errors.hire_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="employment_type">Employment Type *</Label>
                                <Select
                                    value={data.employment_type}
                                    onValueChange={(value) => setData('employment_type', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="full_time">Full Time</SelectItem>
                                        <SelectItem value="part_time">Part Time</SelectItem>
                                        <SelectItem value="contract">Contract</SelectItem>
                                        <SelectItem value="seasonal">Seasonal</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="position_id">Position *</Label>
                                <Select
                                    value={data.position_id ? String(data.position_id) : undefined}
                                    onValueChange={(value) => setData('position_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a position" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {positions.map((position) => (
                                            <SelectItem key={position.id} value={String(position.id)}>
                                                {position.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.position_id && (
                                    <p className="text-sm text-red-600">{errors.position_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="department_id">Department</Label>
                                <Select
                                    value={data.department_id ? String(data.department_id) : undefined}
                                    onValueChange={(value) => setData('department_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a department" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {departments.map((department) => (
                                            <SelectItem key={department.id} value={String(department.id)}>
                                                {department.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.department_id && (
                                    <p className="text-sm text-red-600">{errors.department_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="wage_type">Wage Type *</Label>
                                <Select
                                    value={data.wage_type}
                                    onValueChange={(value) => setData('wage_type', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="salary">Salary</SelectItem>
                                        <SelectItem value="hourly">Hourly</SelectItem>
                                        <SelectItem value="piecework">Piecework</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="wage_amount">Wage Amount *</Label>
                                <Input
                                    id="wage_amount"
                                    type="number"
                                    step="0.01"
                                    value={data.wage_amount}
                                    onChange={(e) => setData('wage_amount', e.target.value)}
                                    required
                                />
                                {errors.wage_amount && (
                                    <p className="text-sm text-red-600">{errors.wage_amount}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="currency">Currency *</Label>
                                <Select
                                    value={data.currency}
                                    onValueChange={(value) => setData('currency', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="USD">USD</SelectItem>
                                        <SelectItem value="ZAR">ZAR</SelectItem>
                                        <SelectItem value="ZIG">ZIG</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Status *</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) => setData('status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                        <SelectItem value="terminated">Terminated</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="address">Address</Label>
                                <Input
                                    id="address"
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                />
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
                            <Link href={`/staff/${staff.id}`}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Staff'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
            </div>
        </AuthenticatedLayout>
    );
}

