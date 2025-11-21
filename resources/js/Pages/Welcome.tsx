import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { 
    TrendingUp, 
    Users, 
    DollarSign, 
    Package, 
    BarChart3, 
    Calendar, 
    Shield, 
    Zap,
    Sprout,
    Activity,
    ShoppingCart,
    FileText,
    Settings
} from 'lucide-react';

interface PageProps {
    auth?: {
        user?: any;
    };
}

export default function Welcome({ auth }: PageProps) {
    const features = [
        {
            icon: Activity,
            title: 'Livestock Management',
            description: 'Track animals, health records, feeding schedules, breeding, and production records in one place.',
        },
        {
            icon: Sprout,
            title: 'Crop Management',
            description: 'Manage crop plantings, soil health, irrigation, pest control, and yield tracking.',
        },
        {
            icon: DollarSign,
            title: 'Financial Management',
            description: 'Comprehensive accounting with transactions, budgets, invoices, payments, and financial reports.',
        },
        {
            icon: ShoppingCart,
            title: 'Point of Sale (POS)',
            description: 'Modern POS system for sales, inventory tracking, and customer management.',
        },
        {
            icon: Package,
            title: 'Inventory Management',
            description: 'Track inventory items, stock levels, suppliers, and purchase orders efficiently.',
        },
        {
            icon: Users,
            title: 'HR & Staff Management',
            description: 'Complete HR solution including onboarding, attendance, payroll, performance appraisals, and more.',
        },
        {
            icon: Calendar,
            title: 'Schedules & Tasks',
            description: 'Plan and manage farm schedules, tasks, and reminders with automated notifications.',
        },
        {
            icon: BarChart3,
            title: 'Reports & Analytics',
            description: 'Generate comprehensive reports for sales, finances, inventory, livestock, and crops.',
        },
        {
            icon: Zap,
            title: 'IoT Integration',
            description: 'Connect with IoT sensors for real-time monitoring of environmental conditions.',
        },
        {
            icon: TrendingUp,
            title: 'Market Tracker',
            description: 'Monitor market prices and trends to make informed business decisions.',
        },
        {
            icon: FileText,
            title: 'Document Management',
            description: 'Store and manage company documents, policies, and employee records securely.',
        },
        {
            icon: Settings,
            title: 'Equipment Management',
            description: 'Track equipment maintenance, usage, and service schedules.',
        },
    ];

    return (
        <>
            <Head title="Welcome - Ellongwani Farm Management System" />
            
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
                {/* Navigation Header */}
                <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between h-16">
                            <div className="flex items-center gap-2">
                                <div className="h-8 w-8 bg-green-600 rounded-lg flex items-center justify-center">
                                    <Sprout className="h-5 w-5 text-white" />
                                </div>
                                <span className="text-xl font-bold text-gray-900">Ellongwani Farm</span>
                            </div>
                            <nav className="flex items-center gap-4">
                                {auth?.user ? (
                                    <Link href="/dashboard">
                                        <Button>Dashboard</Button>
                                    </Link>
                                ) : (
                                    <>
                                        <Link href="/login">
                                            <Button variant="ghost">Login</Button>
                                        </Link>
                                        {/* <Link href="/register">
                                            <Button>Get Started</Button>
                                        </Link> */}
                                    </>
                                )}
                            </nav>
                        </div>
                    </div>
                </header>

                {/* Hero Section */}
                <section className="relative overflow-hidden">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
                        <div className="text-center">
                            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                                
                                <span className="block text-green-600">ELLONGWANI FARM</span>
                            </h1>
                            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                                Streamline your farm operations with our comprehensive platform. Manage livestock, crops, 
                                finances, inventory, staff, and more all in one place.
                            </p>
                            {/* <div className="flex items-center justify-center gap-4">
                                {!auth?.user && (
                                    <>
                                        <Link href="/register">
                                            <Button size="lg" className="text-lg px-8 py-6">
                                                Get Started Free
                                            </Button>
                                        </Link>
                                        <Link href="/login">
                                            <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                                                Login
                                            </Button>
                                        </Link>
                                    </>
                                )}
                            </div> */}
                        </div>
                    </div>
                </section>

                {/* Gallery Section */}
                <section className="py-20 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                                Our Farm in Action
                            </h2>
                            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                                See how we're growing and managing our farm operations with modern techniques and technology.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300">
                                <img 
                                    src="/website/9 Tactics To Grow Irish Potatoes.jpeg" 
                                    alt="Irish Potatoes Growing Techniques"
                                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                                        <h3 className="font-semibold text-lg">Irish Potatoes</h3>
                                        <p className="text-sm text-white/90">Advanced growing techniques</p>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300">
                                <img 
                                    src="/website/Pigs.jpeg" 
                                    alt="Pig Farming"
                                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                                        <h3 className="font-semibold text-lg">Livestock Management</h3>
                                        <p className="text-sm text-white/90">Healthy pig farming</p>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300">
                                <img 
                                    src="/website/Grapes All Lose All.jpeg" 
                                    alt="Grape Farming"
                                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                                        <h3 className="font-semibold text-lg">Grape Production</h3>
                                        <p className="text-sm text-white/90">Quality fruit cultivation</p>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300">
                                <img 
                                    src="/website/plants 🌳.jpeg" 
                                    alt="Plant Nursery"
                                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                                        <h3 className="font-semibold text-lg">Plant Nursery</h3>
                                        <p className="text-sm text-white/90">Healthy seedlings</p>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300">
                                <img 
                                    src="/website/Rosii.jpeg" 
                                    alt="Tomato Farming"
                                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                                        <h3 className="font-semibold text-lg">Tomato Production</h3>
                                        <p className="text-sm text-white/90">Fresh vegetables</p>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300">
                                <img 
                                    src="/website/Seedling Box Tray in Greenhouse by Cjp Overall Size_ 20_ H x 30_ W.jpeg" 
                                    alt="Greenhouse Seedlings"
                                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                                        <h3 className="font-semibold text-lg">Greenhouse Technology</h3>
                                        <p className="text-sm text-white/90">Modern growing systems</p>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300">
                                <img 
                                    src="/website/Fili-West Farms_ A Chicken and Egg Story — Compost and Cava.jpeg" 
                                    alt="Poultry Farming"
                                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                                        <h3 className="font-semibold text-lg">Poultry Farming</h3>
                                        <p className="text-sm text-white/90">Chicken and egg production</p>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300">
                                <img 
                                    src="/website/_.jpeg" 
                                    alt="Farm Operations"
                                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                                        <h3 className="font-semibold text-lg">Farm Operations</h3>
                                        <p className="text-sm text-white/90">Daily farm activities</p>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300">
                                <img 
                                    src="/website/_ (1).jpeg" 
                                    alt="Farm Life"
                                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                                        <h3 className="font-semibold text-lg">Sustainable Farming</h3>
                                        <p className="text-sm text-white/90">Eco-friendly practices</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-20 bg-green-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                                Everything You Need to Run Your Farm
                            </h2>
                            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                                A comprehensive solution designed to help you manage all aspects of your farm operations efficiently.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {features.map((feature, index) => {
                                const Icon = feature.icon;
                                return (
                                    <div
                                        key={index}
                                        className="p-6 rounded-xl border border-gray-200 hover:border-green-300 hover:shadow-lg transition-all duration-300 bg-white"
                                    >
                                        <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                                            <Icon className="h-6 w-6 text-green-600" />
                                        </div>
                                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                            {feature.title}
                                        </h3>
                                        <p className="text-gray-600">
                                            {feature.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Benefits Section */}
                <section className="py-20 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                            <div>
                                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                                    Why Choose Ellongwani Farm System?
                                </h2>
                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="h-10 w-10 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <Shield className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-semibold text-gray-900 mb-1">
                                                Secure & Reliable
                                            </h3>
                                            <p className="text-gray-600">
                                                Your data is safe with enterprise-grade security and regular backups.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="h-10 w-10 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <BarChart3 className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-semibold text-gray-900 mb-1">
                                                Real-time Insights
                                            </h3>
                                            <p className="text-gray-600">
                                                Get instant access to reports and analytics to make data-driven decisions.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="h-10 w-10 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <Zap className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-semibold text-gray-900 mb-1">
                                                Easy to Use
                                            </h3>
                                            <p className="text-gray-600">
                                                Intuitive interface designed for farmers, by farmers. No technical expertise required.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-2xl p-8 shadow-xl">
                                <div className="space-y-6">
                                    <div className="p-4 bg-green-50 rounded-lg">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-gray-600">Livestock Records</span>
                                            <span className="font-semibold text-green-600">10,000+</span>
                                        </div>
                                    </div>
                                    <div className="p-4 bg-green-50 rounded-lg">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-gray-600">Crop Plantings</span>
                                            <span className="font-semibold text-green-600">5,000+</span>
                                        </div>
                                    </div>
                                    <div className="p-4 bg-green-50 rounded-lg">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-gray-600">Transactions</span>
                                            <span className="font-semibold text-green-600">50,000+</span>
                                        </div>
                                    </div>
                                    <div className="p-4 bg-green-50 rounded-lg">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-gray-600">Staff Members</span>
                                            <span className="font-semibold text-green-600">500+</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                {!auth?.user && (
                    <section className="py-20 bg-gradient-to-r from-green-600 to-green-700">
                        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                                Ready to Transform Your Farm Management?
                            </h2>
                            <p className="text-xl text-green-100 mb-8">
                                Join thousands of farmers who trust Ellongwani Farm System for their operations.
                            </p>
                            <div className="flex items-center justify-center gap-4">
                                <Link href="/register">
                                    <Button size="lg" variant="secondary" className="text-lg px-8 py-6">
                                        Start Free Trial
                                    </Button>
                                </Link>
                                <Link href="/login">
                                    <Button size="lg" variant="outline" className="text-lg px-8 py-6 border-white text-white hover:bg-white hover:text-green-600">
                                        Login to Account
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </section>
                )}

                {/* Footer */}
                <footer className="bg-gray-900 text-white py-12">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                            <div>
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="h-8 w-8 bg-green-600 rounded-lg flex items-center justify-center">
                                        <Sprout className="h-5 w-5 text-white" />
                                    </div>
                                    <span className="text-xl font-bold">Ellongwani Farm</span>
                                </div>
                                <p className="text-gray-400">
                                    Complete farm management solution for modern agriculture.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-4">Features</h3>
                                <ul className="space-y-2 text-gray-400">
                                    <li>Livestock Management</li>
                                    <li>Crop Management</li>
                                    <li>Financial Management</li>
                                    <li>POS System</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-4">Resources</h3>
                                <ul className="space-y-2 text-gray-400">
                                    <li>Documentation</li>
                                    <li>Support</li>
                                    <li>Reports</li>
                                    <li>Analytics</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-4">Company</h3>
                                <ul className="space-y-2 text-gray-400">
                                    <li>About</li>
                                    <li>Contact</li>
                                    <li>Privacy</li>
                                    <li>Terms</li>
                                </ul>
                            </div>
                        </div>
                        <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
                            <p>&copy; {new Date().getFullYear()} Ellongwani Farm Management System. All rights reserved.</p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
