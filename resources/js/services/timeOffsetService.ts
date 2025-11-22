/**
 * Frontend time offset service
 * Handles client time tracking and validation
 */

import { getClientTime } from '@/utils/timezone';

export interface TimeOffsetError {
    message: string;
    logout?: boolean;
}

export class TimeOffsetService {
    private static readonly MAX_OFFSET_CHANGE = 60; // seconds
    private static offsetCache: number | null = null;
    private static lastValidation: number = 0;

    /**
     * Get client time as ISO string
     */
    static getClientTime(): string {
        return getClientTime();
    }

    /**
     * Validate time offset (client-side check)
     * This is a preliminary check, server validation is authoritative
     */
    static validateOffset(storedOffset: number | null, currentClientTime: string): boolean {
        if (storedOffset === null) {
            return true; // First time, allow
        }

        const currentClientTimestamp = new Date(currentClientTime).getTime() / 1000;
        const currentServerTimestamp = Date.now() / 1000;
        const currentOffset = currentServerTimestamp - currentClientTimestamp;

        const offsetChange = Math.abs(currentOffset - storedOffset);

        return offsetChange <= this.MAX_OFFSET_CHANGE;
    }

    /**
     * Calculate time offset from server and client times
     */
    static calculateOffset(serverTime: string, clientTime: string): number {
        const serverTimestamp = new Date(serverTime).getTime() / 1000;
        const clientTimestamp = new Date(clientTime).getTime() / 1000;
        return serverTimestamp - clientTimestamp;
    }

    /**
     * Check if client time is valid (year range check)
     */
    static isClientTimeValid(clientTime: string): boolean {
        const clientDate = new Date(clientTime);
        if (isNaN(clientDate.getTime())) {
            return false;
        }

        const clientYear = clientDate.getFullYear();
        const currentYear = new Date().getFullYear();

        return clientYear >= 2020 && clientYear <= (currentYear + 1);
    }
}
