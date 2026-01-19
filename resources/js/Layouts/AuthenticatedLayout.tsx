import Sidebar from '@/Components/Sidebar';
import NotificationDropdown from '@/Components/NotificationDropdown';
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
                {/* Top header bar with notifications */}
                <header className="fixed top-0 right-0 left-0 lg:left-64 z-30 bg-white border-b border-gray-200 shadow-sm h-16 flex items-center justify-end px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-4">
                        {/* Notification dropdown on the far right */}
                        <NotificationDropdown />
                    </div>
                </header>

                {/* Conditional header (if provided) */}
                {header && (
                    <div className="mt-16 border-b border-gray-200 bg-white relative z-20">
                        <div className="px-4 py-4 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </div>
                )}

                {/* Main content */}
                <main className="pt-6 pb-6">
                    <div className={containerClasses}>{children}</div>
                </main>
            </div>
        </div>
    );
}
