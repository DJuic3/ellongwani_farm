import Sidebar from '@/Components/Sidebar';
import { PropsWithChildren, ReactNode } from 'react';

interface AuthenticatedLayoutProps {
    header?: ReactNode;
    fullWidth?: boolean;
}

export default function Authenticated({
    header,
    children,
    fullWidth = false,
}: PropsWithChildren<AuthenticatedLayoutProps>) {
    const containerClasses = fullWidth
        ? 'w-full max-w-none px-4 sm:px-6 lg:px-8'
        : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';

    return (
        <div className="min-h-screen bg-gray-50">
            <Sidebar />
            
            {/* Main content area */}
            <div className="lg:pl-64">
                {/* Top header bar (if needed) */}
                {header && (
                    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm lg:top-0">
                        <div className="px-4 py-4 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </header>
                )}

                {/* Main content */}
                <main className="pt-16 pb-6 lg:pt-6 lg:pb-6">
                    <div className={containerClasses}>{children}</div>
                </main>
            </div>
        </div>
    );
}
