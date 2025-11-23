# Automatic Schedule Email Notifications

## Overview

The system now automatically sends emails **when the schedule time is reached**, in addition to the existing reminder system that sends emails 1 hour before.

## How It Works

### Two Email Systems

1. **Reminder Emails** (1 hour before)
   - Command: `schedules:send-reminders`
   - Runs: Every hour
   - Purpose: Remind users about upcoming schedules

2. **Notification Emails** (at schedule time) ⭐ NEW
   - Command: `schedules:send-notifications`
   - Runs: Every minute
   - Purpose: Notify users when the schedule time is reached

### Technical Details

- **Time Window**: The notification system uses a 5-minute window to account for cron timing variations
- **Tracking**: Uses `notification_sent_at` field to prevent duplicate emails
- **Recurring Schedules**: For recurring schedules, notifications can be sent again after a cooldown period

## Setup

### 1. Run Migration

The migration has already been run, which adds the `notification_sent_at` field to the schedules table.

### 2. Configure Cron Job

Ensure your cron job is set up to run every minute:

```bash
* * * * * cd /path-to-your-project && php artisan schedule:run >> /dev/null 2>&1
```

### 3. Verify Scheduled Tasks

Check that the tasks are scheduled:

```bash
php artisan schedule:list
```

You should see:
```
* * * * *  php artisan schedules:send-notifications  Next Due: X seconds from now
0 * * * *  php artisan schedules:send-reminders --hours=1  Next Due: X minutes from now
```

## Testing

### Test Notification Command

**Dry run** (see what would be sent):
```bash
php artisan schedules:send-notifications --dry-run
```

**Actual run**:
```bash
php artisan schedules:send-notifications
```

**Custom window** (check 10-minute window instead of default 5):
```bash
php artisan schedules:send-notifications --window=10
```

### Test with a Schedule

1. Create a schedule with:
   - Status: `active`
   - Start Date: Today
   - Scheduled Time: Current time + 1 minute (or within 5 minutes)
   - Assigned To: A user with an email address

2. Wait for the cron to run (or run manually):
```bash
php artisan schedules:send-notifications
```

3. Check the email was sent and `notification_sent_at` was updated

## Requirements

For a schedule to receive automatic notifications at its scheduled time:

1. ✅ `status` = 'active'
2. ✅ `assigned_to` is set (has an assigned user)
3. ✅ `start_date` matches today's date
4. ✅ `scheduled_time` is within 5 minutes of current time (or null for all-day schedules)
5. ✅ `notification_sent_at` is null (hasn't been sent yet) OR schedule is recurring

## All-Day Schedules

For schedules without a specific time (`scheduled_time` is null):
- Notifications are sent once per day between midnight and 1:00 AM
- This ensures all-day schedules get notified at the start of the day

## Recurring Schedules

For recurring schedules:
- Notifications can be sent multiple times
- There's a cooldown period (2x the window, default 10 minutes) to prevent spam
- After the cooldown, the schedule can receive notifications again

## Database Changes

### New Field

- `notification_sent_at` (timestamp, nullable)
  - Tracks when the "at schedule time" notification was sent
  - Prevents duplicate emails for the same schedule occurrence

### Migration

The migration has been run automatically. If you need to run it manually:

```bash
php artisan migrate
```

## Monitoring

### Check Logs

```bash
tail -f storage/logs/laravel.log | grep -i "schedule\|notification"
```

### Check Database

```sql
-- See schedules that have received notifications
SELECT id, title, start_date, scheduled_time, notification_sent_at 
FROM schedules 
WHERE notification_sent_at IS NOT NULL 
ORDER BY notification_sent_at DESC;

-- See schedules due today that haven't received notifications
SELECT id, title, start_date, scheduled_time 
FROM schedules 
WHERE status = 'active'
  AND assigned_to IS NOT NULL
  AND DATE(start_date) = CURDATE()
  AND notification_sent_at IS NULL;
```

## Troubleshooting

### Emails Not Sending

1. **Check cron is running**:
   ```bash
   ps aux | grep "schedule:run"
   ```

2. **Check email configuration**:
   - Verify `.env` has correct `MAIL_*` settings
   - Test email: `php artisan tinker` then `Mail::raw('test', fn($m) => $m->to('your@email.com')->subject('test'));`

3. **Check schedule requirements**:
   - Schedule must be active
   - Must have assigned user
   - Start date must be today
   - Scheduled time must be within 5-minute window

4. **Check logs**:
   ```bash
   tail -f storage/logs/laravel.log
   ```

### Duplicate Emails

- The system prevents duplicates using `notification_sent_at`
- If you see duplicates, check if multiple cron jobs are running
- Verify `notification_sent_at` is being updated after sending

### Timing Issues

- The 5-minute window accounts for cron timing variations
- If schedules are missed, increase the window: `--window=10`
- For more precise timing, consider running the command more frequently (though every minute is already quite frequent)

## Manual Testing

To test immediately without waiting for cron:

```bash
# Test notification command
php artisan schedules:send-notifications

# Test reminder command
php artisan schedules:send-reminders --hours=1
```

## Summary

✅ **Automatic emails are now sent when schedule time is reached**
✅ **Runs every minute via cron job**
✅ **Prevents duplicate emails**
✅ **Supports recurring schedules**
✅ **Works with all-day schedules**

The system will automatically send emails when:
- A schedule's time is reached (within 5-minute window)
- The schedule is active
- The schedule has an assigned user with an email address
- The notification hasn't been sent yet (or is recurring)

