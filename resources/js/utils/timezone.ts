/**
 * Timezone utilities for consistent date/time handling in GMT+2 (Africa/Harare)
 */

export const APP_TIMEZONE = 'Africa/Harare';

/**
 * Format date in GMT+2 timezone
 */
export function formatDateGMT2(date: Date | string | null | undefined): string {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return '';

    return new Intl.DateTimeFormat('en-US', {
        timeZone: APP_TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(dateObj);
}

/**
 * Format date with GMT+2 timezone
 */
export function formatDate(date: Date | string | null | undefined): string {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return '';

    return new Intl.DateTimeFormat('en-US', {
        timeZone: APP_TIMEZONE,
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(dateObj);
}

/**
 * Format date and time with GMT+2 timezone
 */
export function formatDateTime(date: Date | string | null | undefined): string {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return '';

    return new Intl.DateTimeFormat('en-US', {
        timeZone: APP_TIMEZONE,
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    }).format(dateObj);
}

/**
 * Format short date with GMT+2 timezone
 */
export function formatShortDate(date: Date | string | null | undefined): string {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return '';

    return new Intl.DateTimeFormat('en-US', {
        timeZone: APP_TIMEZONE,
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(dateObj);
}

/**
 * Get current time in GMT+2
 */
export function nowGMT2(): Date {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    // GMT+2 is UTC+2, so add 2 hours (7200000 ms)
    const gmt2 = new Date(utc + (2 * 3600000));
    return gmt2;
}

/**
 * Convert date to GMT+2 timezone
 */
export function toGMT2(date: Date | string): Date {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return new Date();

    const utc = dateObj.getTime() + (dateObj.getTimezoneOffset() * 60000);
    // GMT+2 is UTC+2, so add 2 hours (7200000 ms)
    const gmt2 = new Date(utc + (2 * 3600000));
    return gmt2;
}

/**
 * Get current client time as ISO string
 */
export function getClientTime(): string {
    return new Date().toISOString();
}
