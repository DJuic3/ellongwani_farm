import { useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { TimeOffsetService } from '@/services/timeOffsetService';

/**
 * Hook to monitor time offset and handle time manipulation
 */
export function useTimeOffset() {
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        // Monitor time offset periodically (every 5 minutes)
        intervalRef.current = setInterval(() => {
            const clientTime = TimeOffsetService.getClientTime();
            
            // Basic client-side validation
            if (!TimeOffsetService.isClientTimeValid(clientTime)) {
                alert('System date is invalid. Please synchronize your system clock.');
                router.post('/logout');
                return;
            }

            // Note: Full validation happens on server via middleware
            // This is just a periodic check for obvious issues
        }, 5 * 60 * 1000); // 5 minutes

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);

    return {
        getClientTime: TimeOffsetService.getClientTime,
    };
}
