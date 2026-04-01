import type { ComponentType } from 'react';
import { useEffect, useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import {
    LayoutDashboard, 
    Package, 
    Sprout, 
    DollarSign, 
    FileText, 
    User, 
    LogOut,
    Menu,
    X,
    ChevronRight,
    Users,
    Truck,
    ShoppingCart,
    Wrench,
    Box,
    Heart,
    Utensils,
    Baby,
    Scale,
    Milk,
    NotebookText,
    Calendar,
    Droplets,
    Bug,
    Wheat,
    Wallet,
    Receipt,
    CreditCard,
    Clock,
    CalendarDays,
    CheckSquare,
    CalendarCheck,
    Cloud,
    TrendingUp,
    Bell,
    Radio,
    Shield,
    Key,
    ScanLine,
    Building2,
    CheckCircle2,
    UserPlus,
    Briefcase,
    Banknote,
    TrendingDown,
    Award,
    Plane,
    AlertTriangle,
    Cake,
    DoorOpen,
    FileCheck,
    FolderOpen,
    Upload,
    Zap,
    Route as RouteIcon,
    Droplet,
    Wrench as WrenchIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NotificationDropdown from '@/Components/NotificationDropdown';
import { PageProps } from '@/types';

interface SidebarItem {
    name: string;
    href: string;
    icon: ComponentType<{ className?: string }>;
    active?: boolean;
    group?: string;
}

export default function Sidebar() {
    const { props } = usePage<PageProps>();
    const user = props.auth?.user;
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
    const farms = (user?.farms ?? []) as Array<{ id: number; name: string }>;
    const currentFarmId = user?.current_farm_id ?? null;

    const handleFarmSwitch = (farmId: number) => {
        if (farmId === currentFarmId) {
            setIsMobileMenuOpen(false);
            return;
        }

        router.post(
            route('farms.switch'),
            { farm_id: farmId },
            {
                preserveScroll: true,
                onSuccess: () => setIsMobileMenuOpen(false),
            }
        );
    };

    const toggleGroup = (group: string) => {
        setCollapsedGroups((previous) => ({
            ...previous,
            [group]: !previous[group],
        }));
    };

    useEffect(() => {
        const saved = window.localStorage.getItem('sidebar-collapsed-groups');
        if (!saved) return;

        try {
            const parsed = JSON.parse(saved) as Record<string, boolean>;
            setCollapsedGroups(parsed);
        } catch {
            window.localStorage.removeItem('sidebar-collapsed-groups');
        }
    }, []);

    useEffect(() => {
        window.localStorage.setItem('sidebar-collapsed-groups', JSON.stringify(collapsedGroups));
    }, [collapsedGroups]);

    if (!user) {
        return null;
    }

    const navigation: SidebarItem[] = [
        // Dashboard (no group - always at top)
        {
            name: 'Dashboard',
            href: route('dashboard'),
            icon: LayoutDashboard,
            active: route().current('dashboard'),
        },
        // Sales & POS
        {
            name: 'Point of Sale',
            href: '/pos',
            icon: ScanLine,
            active: route().current('pos.*'),
            group: 'Sales & POS',
        },
        {
            name: 'Sales',
            href: '/sales',
            icon: Receipt,
            active: route().current('sales.*'),
            group: 'Sales & POS',
        },
        // Livestock
        {
            name: 'Animals',
            href: '/animals',
            icon: Package,
            active: route().current('animals.*'),
            group: 'Livestock',
        },
        {
            name: 'Health Records',
            href: '/health-records',
            icon: Heart,
            active: route().current('health-records.*'),
            group: 'Livestock',
        },
        {
            name: 'Feeding Records',
            href: '/feeding-records',
            icon: Utensils,
            active: route().current('feeding-records.*'),
            group: 'Livestock',
        },
        {
            name: 'Breeding Records',
            href: '/breeding-records',
            icon: Baby,
            active: route().current('breeding-records.*'),
            group: 'Livestock',
        },
        {
            name: 'Weight Records',
            href: '/weight-records',
            icon: Scale,
            active: route().current('weight-records.*'),
            group: 'Livestock',
        },
        {
            name: 'Production Records',
            href: '/production-records',
            icon: Milk,
            active:
                (route().current('production-records.index') ||
                    route().current('production-records.create') ||
                    route().current('production-records.show') ||
                    route().current('production-records.edit')) &&
                !route().current('production-records.egg-log') &&
                !route().current('production-records.import'),
            group: 'Livestock',
        },
        {
            name: 'Daily Egg Log',
            href: route('production-records.egg-log'),
            icon: NotebookText,
            active: route().current('production-records.egg-log'),
            group: 'Livestock',
        },
        // Horticulture
        {
            name: 'Crops',
            href: '/crops',
            icon: Sprout,
            active: route().current('crops.*'),
            group: 'Horticulture',
        },
        {
            name: 'Plantings',
            href: '/plantings',
            icon: Calendar,
            active: route().current('plantings.*'),
            group: 'Horticulture',
        },
        {
            name: 'Soil Health',
            href: '/soil-health',
            icon: Sprout,
            active: route().current('soil-health.*'),
            group: 'Horticulture',
        },
        {
            name: 'Irrigation',
            href: '/irrigation',
            icon: Droplets,
            active: route().current('irrigation.*'),
            group: 'Horticulture',
        },
        {
            name: 'Pest/Disease',
            href: '/pest-disease',
            icon: Bug,
            active: route().current('pest-disease.*'),
            group: 'Horticulture',
        },
        {
            name: 'Yield Records',
            href: '/yield-records',
            icon: Wheat,
            active: route().current('yield-records.*'),
            group: 'Horticulture',
        },
        // Financial
        {
            name: 'Transactions',
            href: '/transactions',
            icon: DollarSign,
            active: route().current('transactions.*'),
            group: 'Financial Operations',
        },
        {
            name: 'Budgets',
            href: '/budgets',
            icon: Wallet,
            active: route().current('budgets.*'),
            group: 'Financial Operations',
        },
        {
            name: 'Invoices',
            href: '/invoices',
            icon: Receipt,
            active: route().current('invoices.*'),
            group: 'Financial Operations',
        },
        {
            name: 'Accounts',
            href: '/accounts',
            icon: CreditCard,
            active: route().current('accounts.*'),
            group: 'Financial Operations',
        },
        {
            name: 'Payments',
            href: '/payments',
            icon: DollarSign,
            active: route().current('payments.*'),
            group: 'Financial Operations',
        },
        {
            name: 'Reconciliations',
            href: '/reconciliations',
            icon: CreditCard,
            active: route().current('reconciliations.*'),
            group: 'Financial Operations',
        },
        {
            name: 'Journal Entries',
            href: '/journal-entries',
            icon: FileText,
            active: route().current('journal-entries.*'),
            group: 'Financial Operations',
        },
        {
            name: 'Trial Balance',
            href: '/financial-statements/trial-balance',
            icon: TrendingUp,
            active: route().current('financial-statements.trial-balance'),
            group: 'Financial Statements',
        },
        {
            name: 'Income Statement',
            href: '/financial-statements/income-statement',
            icon: DollarSign,
            active: route().current('financial-statements.income-statement'),
            group: 'Financial Statements',
        },
        {
            name: 'Balance Sheet',
            href: '/financial-statements/balance-sheet',
            icon: Wallet,
            active: route().current('financial-statements.balance-sheet'),
            group: 'Financial Statements',
        },
        // Staff & HR
        {
            name: 'Staff',
            href: '/staff',
            icon: Users,
            active: route().current('staff.index') || route().current('staff.create') || route().current('staff.show') || route().current('staff.edit'),
            group: 'Staff & HR',
        },
        {
            name: 'Attendance',
            href: '/attendance',
            icon: Clock,
            active: route().current('attendance.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Leave',
            href: '/leave',
            icon: CalendarDays,
            active: route().current('leave.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Training',
            href: '/training',
            icon: User,
            active: route().current('training.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Audit Logs',
            href: '/employee-audit-logs',
            icon: FileText,
            active: route().current('employee-audit-logs.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Onboarding',
            href: '/onboarding',
            icon: UserPlus,
            active: route().current('onboarding.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Employee Assets',
            href: '/employee-assets',
            icon: Briefcase,
            active: route().current('employee-assets.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Employee Loans',
            href: '/employee-loans',
            icon: Banknote,
            active: route().current('employee-loans.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Performance',
            href: '/performance-appraisals',
            icon: Award,
            active: route().current('performance-appraisals.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Salary Logs',
            href: '/salary-logs',
            icon: DollarSign,
            active: route().current('salary-logs.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Travel & Subsistence',
            href: '/travel-subsistence',
            icon: Plane,
            active: route().current('travel-subsistence.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Discipline Records',
            href: '/discipline-records',
            icon: AlertTriangle,
            active: route().current('discipline-records.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Employee Events',
            href: '/employee-events',
            icon: Cake,
            active: route().current('employee-events.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Exit Clearances',
            href: '/exit-clearances',
            icon: DoorOpen,
            active: route().current('exit-clearances.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Company Profiles',
            href: '/company-profiles',
            icon: Building2,
            active: route().current('company-profiles.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Company Policies',
            href: '/company-policies',
            icon: FileCheck,
            active: route().current('company-policies.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Company Documents',
            href: '/company-documents',
            icon: FolderOpen,
            active: route().current('company-documents.*'),
            group: 'Staff & HR',
        },
        {
            name: 'Employee Documents',
            href: '/employee-documents',
            icon: Upload,
            active: route().current('employee-documents.*'),
            group: 'Staff & HR',
        },
        // Suppliers & Procurement
        {
            name: 'Suppliers',
            href: '/suppliers',
            icon: Truck,
            active: route().current('suppliers.*'),
            group: 'Suppliers & Procurement',
        },
        {
            name: 'Contracts',
            href: '/contracts',
            icon: FileText,
            active: route().current('contracts.*'),
            group: 'Suppliers & Procurement',
        },
        {
            name: 'Purchase Orders',
            href: '/purchase-orders',
            icon: Receipt,
            active: route().current('purchase-orders.*'),
            group: 'Suppliers & Procurement',
        },
        // Customers
        {
            name: 'Customers',
            href: '/customers',
            icon: ShoppingCart,
            active: route().current('customers.*'),
            group: 'Customers',
        },
        {
            name: 'Communications',
            href: '/communications',
            icon: Bell,
            active: route().current('communications.*'),
            group: 'Customers',
        },
        // Operations
        {
            name: 'Equipment',
            href: '/equipment',
            icon: Wrench,
            active: route().current('equipment.*'),
            group: 'Operations',
        },
        {
            name: 'Inventory',
            href: '/inventory',
            icon: Box,
            active: route().current('inventory.*'),
            group: 'Operations',
        },
        {
            name: 'Tasks',
            href: '/tasks',
            icon: CheckSquare,
            active: route().current('tasks.*'),
            group: 'Operations',
        },
        {
            name: 'Schedules',
            href: '/schedules',
            icon: CalendarCheck,
            active: route().current('schedules.*'),
            group: 'Operations',
        },
        // Logistics
        {
            name: 'Vehicles',
            href: '/vehicles',
            icon: Truck,
            active: route().current('vehicles.*'),
            group: 'Logistics',
        },
        {
            name: 'Shipments',
            href: '/shipments',
            icon: Package,
            active: route().current('shipments.*'),
            group: 'Logistics',
        },
        {
            name: 'Routes',
            href: '/routes',
            icon: RouteIcon,
            active: route().current('routes.*'),
            group: 'Logistics',
        },
        {
            name: 'Drivers',
            href: '/drivers',
            icon: User,
            active: route().current('drivers.*'),
            group: 'Logistics',
        },
        {
            name: 'Fuel Records',
            href: '/fuel-records',
            icon: Droplet,
            active: route().current('fuel-records.*'),
            group: 'Logistics',
        },
        {
            name: 'Vehicle Maintenance',
            href: '/vehicle-maintenance',
            icon: WrenchIcon,
            active: route().current('vehicle-maintenance.*'),
            group: 'Logistics',
        },
        {
            name: 'Electricity Meters',
            href: '/electricity-meters',
            icon: Zap,
            active: route().current('electricity-meters.*'),
            group: 'Logistics',
        },
        {
            name: 'Electricity Readings',
            href: '/electricity-readings',
            icon: Zap,
            active: route().current('electricity-readings.*'),
            group: 'Logistics',
        },
        // Monitoring & Analytics
        {
            name: 'Weather',
            href: '/weather',
            icon: Cloud,
            active: route().current('weather.*'),
            group: 'Monitoring & Analytics',
        },
        {
            name: 'Market Trackers',
            href: '/market-trackers',
            icon: TrendingUp,
            active: route().current('market-trackers.*'),
            group: 'Monitoring & Analytics',
        },
        {
            name: 'Notifications',
            href: '/notifications',
            icon: Bell,
            active: route().current('notifications.*'),
            group: 'Monitoring & Analytics',
        },
        {
            name: 'Alerts',
            href: '/alerts',
            icon: AlertTriangle,
            active: route().current('alerts.*'),
            group: 'Monitoring & Analytics',
        },
        {
            name: 'IoT Sensors',
            href: '/sensors',
            icon: Radio,
            active: route().current('sensors.*'),
            group: 'Monitoring & Analytics',
        },
        // Reports
        {
            name: 'Reports',
            href: route('reports.index'),
            icon: FileText,
            active: route().current('reports.*'),
            group: 'Reports & Analytics',
        },
        // Administration
        {
            name: 'Roles',
            href: '/roles',
            icon: Shield,
            active: route().current('roles.*'),
            group: 'Administration',
        },
        {
            name: 'Permissions',
            href: '/permissions',
            icon: Key,
            active: route().current('permissions.*'),
            group: 'Administration',
        },
        {
            name: 'User Activity Logs',
            href: '/user-activity-logs',
            icon: FileText,
            active: route().current('user-activity-logs.*'),
            group: 'Administration',
        },
    ];

    return (
        <>
            {/* Mobile menu button */}
            <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm">
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        router.visit('/', {
                            preserveScroll: true,
                        });
                    }}
                    className="flex items-center gap-2"
                >
                    <ApplicationLogo className="h-7 w-auto fill-current text-gray-800" />
                    <span className="text-sm font-semibold text-gray-900">Ellongwani</span>
                </button>
                <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                    aria-label="Toggle menu"
                >
                    {isMobileMenuOpen ? (
                        <X className="h-6 w-6" />
                    ) : (
                        <Menu className="h-6 w-6" />
                    )}
                </button>
            </div>

            {/* Mobile sidebar overlay */}
            {isMobileMenuOpen && (
                <div
                    className="lg:hidden fixed inset-0 z-40 bg-black/50"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed top-0 left-0 z-40 h-screen transition-transform duration-300 ease-in-out",
                    "lg:translate-x-0",
                    isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
                    "w-64 bg-white border-r border-gray-200 flex flex-col overflow-hidden"
                )}
            >
                {/* Logo */}
                <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 bg-white flex-shrink-0">
                    <button
                        type="button"
                        onClick={(e) => {
                            e.preventDefault();
                            router.visit('/', {
                                preserveScroll: true,
                            });
                        }}
                        className="flex items-center gap-2"
                    >
                        <ApplicationLogo className="h-8 w-auto fill-current text-gray-800" />
                        <span className="text-lg font-semibold text-gray-900">
                            Ellongwani
                        </span>
                    </button>
                    <button
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                        aria-label="Close menu"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {farms.length > 0 && (
                    <div className="px-4 py-4 border-b border-gray-200 bg-gray-50">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Your Farms
                            </p>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    router.visit(route('farms.create'), {
                                        preserveScroll: true,
                                        onSuccess: () => setIsMobileMenuOpen(false),
                                    });
                                }}
                                className="text-xs font-semibold text-primary hover:underline"
                            >
                                + Add Farm
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.preventDefault();
                                router.visit(route('farms.index'), {
                                    preserveScroll: true,
                                    onSuccess: () => setIsMobileMenuOpen(false),
                                });
                            }}
                            className="mt-3 w-full rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-left text-sm font-semibold text-primary transition-colors hover:bg-primary/15"
                        >
                            Manage Farms
                        </button>
                        <div className="mt-3 space-y-2">
                            {farms.map((farm) => {
                                const isActive = farm.id === currentFarmId;
                                return (
                                    <button
                                        key={farm.id}
                                        type="button"
                                        onClick={() => handleFarmSwitch(farm.id)}
                                        className={cn(
                                            "w-full flex items-center gap-3 rounded-lg border px-3 py-2 text-sm font-medium transition-all",
                                            isActive
                                                ? "border-primary/30 bg-primary/10 text-primary"
                                                : "border-gray-200 bg-white text-gray-700 hover:border-primary/30 hover:text-primary"
                                        )}
                                    >
                                        <Building2 className="h-4 w-4 flex-shrink-0" />
                                        <span className="truncate">{farm.name}</span>
                                        {isActive && (
                                            <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Navigation */}
                <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto min-h-0">
                    {navigation.map((item, index) => {
                        const Icon = item.icon;
                        const showGroupHeader = item.group && (
                            index === 0 || 
                            navigation[index - 1].group !== item.group
                        );
                        const isCollapsed = item.group ? !!collapsedGroups[item.group] : false;

                        if (item.group && showGroupHeader && isCollapsed) {
                            return (
                                <div key={item.name}>
                                    <button
                                        type="button"
                                        onClick={() => toggleGroup(item.group!)}
                                        className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700"
                                    >
                                        <span>{item.group}</span>
                                        <ChevronRight className="h-3 w-3" />
                                    </button>
                                </div>
                            );
                        }

                        if (item.group && !showGroupHeader && isCollapsed) {
                            return null;
                        }
                        
                        return (
                            <div key={item.name}>
                                {showGroupHeader && (
                                    <button
                                        type="button"
                                        onClick={() => toggleGroup(item.group!)}
                                        className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700"
                                    >
                                        <span>{item.group}</span>
                                        <ChevronRight className="h-3 w-3 rotate-90" />
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        router.visit(item.href, {
                                            preserveScroll: true,
                                            onSuccess: () => setIsMobileMenuOpen(false),
                                        });
                                    }}
                                    className={cn(
                                        "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left",
                                        item.active
                                            ? "bg-primary text-primary-foreground"
                                            : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                                    )}
                                >
                                    <Icon className="h-5 w-5 flex-shrink-0" />
                                    <span className="truncate">{item.name}</span>
                                    {item.active && (
                                        <ChevronRight className="h-4 w-4 ml-auto flex-shrink-0" />
                                    )}
                                </button>
                            </div>
                        );
                    })}
                </nav>

                {/* User section */}
                <div className="border-t border-gray-200 p-4 bg-white flex-shrink-0">
                    <Dropdown>
                        <Dropdown.Trigger>
                            <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors">
                                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex-shrink-0">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 text-left min-w-0">
                                    <div className="text-sm font-medium text-gray-900 truncate">
                                        {user.name}
                                    </div>
                                    <div className="text-xs text-gray-500 truncate">
                                        {user.email}
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            </button>
                        </Dropdown.Trigger>
                        <Dropdown.Content align="left" width="48" position="top">
                            <Dropdown.Link
                                href={route('profile.edit')}
                                className="flex items-center gap-2"
                            >
                                <User className="h-4 w-4" />
                                Profile
                            </Dropdown.Link>
                            <Dropdown.Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                className="flex items-center gap-2 text-red-600 hover:text-red-700"
                            >
                                <LogOut className="h-4 w-4" />
                                Log Out
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                </div>
            </aside>
        </>
    );
}

