<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class TimeOffsetService
{
    /**
     * Maximum allowed time difference during login (5 minutes)
     */
    const MAX_LOGIN_OFFSET = 300; // seconds

    /**
     * Maximum allowed offset change during session (60 seconds)
     */
    const MAX_OFFSET_CHANGE = 60; // seconds

    /**
     * Cache duration for offset storage (24 hours)
     */
    const OFFSET_CACHE_DURATION = 86400; // seconds

    /**
     * Store initial time offset on login
     *
     * @param int $userId
     * @param string $clientTime ISO 8601 string
     * @return int|null Offset in seconds, or null if invalid
     */
    public static function storeInitialOffset(int $userId, string $clientTime): ?int
    {
        try {
            $clientTimestamp = strtotime($clientTime);
            $serverTimestamp = time(); // UTC time
            
            if ($clientTimestamp === false) {
                Log::warning('Invalid client time format', [
                    'user_id' => $userId,
                    'client_time' => $clientTime,
                ]);
                return null;
            }

            // Calculate offset: serverTime - clientTime
            $offset = $serverTimestamp - $clientTimestamp;

            // Validate year range
            $clientYear = (int) date('Y', $clientTimestamp);
            $currentYear = (int) date('Y');
            if ($clientYear < 2020 || $clientYear > ($currentYear + 1)) {
                Log::warning('Invalid client year', [
                    'user_id' => $userId,
                    'client_year' => $clientYear,
                    'current_year' => $currentYear,
                ]);
                return null;
            }

            // Validate offset is within acceptable range during login
            if (abs($offset) > self::MAX_LOGIN_OFFSET) {
                Log::warning('Time offset too large during login', [
                    'user_id' => $userId,
                    'offset' => $offset,
                    'max_allowed' => self::MAX_LOGIN_OFFSET,
                ]);
                return null;
            }

            // Store offset in cache
            $cacheKey = self::getOffsetCacheKey($userId);
            Cache::put($cacheKey, $offset, self::OFFSET_CACHE_DURATION);

            Log::info('Time offset stored', [
                'user_id' => $userId,
                'offset' => $offset,
            ]);

            return $offset;
        } catch (\Exception $e) {
            Log::error('Error storing time offset', [
                'user_id' => $userId,
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }

    /**
     * Validate time offset on request
     *
     * @param int $userId
     * @param string $clientTime ISO 8601 string
     * @return bool True if valid, false if time manipulation detected
     */
    public static function validateOffset(int $userId, string $clientTime): bool
    {
        try {
            $clientTimestamp = strtotime($clientTime);
            
            if ($clientTimestamp === false) {
                Log::warning('Invalid client time format in validation', [
                    'user_id' => $userId,
                    'client_time' => $clientTime,
                ]);
                return false;
            }

            $serverTimestamp = time(); // UTC time
            $currentOffset = $serverTimestamp - $clientTimestamp;

            // Get stored offset
            $cacheKey = self::getOffsetCacheKey($userId);
            $storedOffset = Cache::get($cacheKey);

            // If no stored offset, this might be a new session - allow with warning
            if ($storedOffset === null) {
                Log::warning('No stored offset found, storing new offset', [
                    'user_id' => $userId,
                ]);
                Cache::put($cacheKey, $currentOffset, self::OFFSET_CACHE_DURATION);
                return true;
            }

            // Check if offset changed significantly
            $offsetChange = abs($currentOffset - $storedOffset);
            
            if ($offsetChange > self::MAX_OFFSET_CHANGE) {
                Log::warning('Time manipulation detected', [
                    'user_id' => $userId,
                    'stored_offset' => $storedOffset,
                    'current_offset' => $currentOffset,
                    'offset_change' => $offsetChange,
                    'max_allowed_change' => self::MAX_OFFSET_CHANGE,
                ]);
                return false;
            }

            return true;
        } catch (\Exception $e) {
            Log::error('Error validating time offset', [
                'user_id' => $userId,
                'error' => $e->getMessage(),
            ]);
            return false;
        }
    }

    /**
     * Clear stored offset (on logout)
     *
     * @param int $userId
     */
    public static function clearOffset(int $userId): void
    {
        $cacheKey = self::getOffsetCacheKey($userId);
        Cache::forget($cacheKey);
    }

    /**
     * Get cache key for user's time offset
     *
     * @param int $userId
     * @return string
     */
    private static function getOffsetCacheKey(int $userId): string
    {
        return "time_offset:user:{$userId}";
    }
}
