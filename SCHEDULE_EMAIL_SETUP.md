# Schedule Email Setup and Troubleshooting Guide

## Problem: Not Receiving Emails for Schedules

If you're not receiving emails when viewing schedules at `http://64.23.132.106:82/schedules/1`, here are the solutions:

## 1. Configure Email Settings

The default email configuration is set to 'log' mode, which means emails are logged to files instead of being sent. You need to configure your email settings.

### Check Current Email Configuration

Check your `.env` file for these settings:

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@ellongwani.com
MAIL_FROM_NAME="Ellongwani Farm"
```

### Common Email Providers

#### Gmail
```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password  # Use App Password, not regular password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=your-email@gmail.com
MAIL_FROM_NAME="Ellongwani Farm"
```

**Note**: For Gmail, you need to:
1. Enable 2-factor authentication
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Use the App Password in `MAIL_PASSWORD`

#### Mailtrap (Testing)
```env
MAIL_MAILER=smtp
MAIL_HOST=sandbox.smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=your-mailtrap-username
MAIL_PASSWORD=your-mailtrap-password
MAIL_ENCRYPTION=tls
```

#### SendGrid
```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.sendgrid.net
MAIL_PORT=587
MAIL_USERNAME=apikey
MAIL_PASSWORD=your-sendgrid-api-key
MAIL_ENCRYPTION=tls
```

#### Mailgun
```env
MAIL_MAILER=mailgun
MAILGUN_DOMAIN=your-domain.mailgun.org
MAILGUN_SECRET=your-mailgun-secret
```

### After Updating .env

1. Clear config cache:
```bash
php artisan config:clear
php artisan cache:clear
```

2. Test email configuration:
```bash
php artisan tinker
```
Then run:
```php
Mail::raw('Test email', function($message) {
    $message->to('your-email@example.com')
            ->subject('Test Email');
});
```

## 2. Manual Email Sending (NEW FEATURE)

A new feature has been added to manually send email reminders from the schedule detail page.

### How to Use

1. Navigate to a schedule detail page (e.g., `/schedules/1`)
2. The schedule must have:
   - An assigned user (`assigned_to`)
   - The assigned user must have an email address
3. Use the "Send Reminder" button (you may need to add this to your frontend)

### API Endpoint

**POST** `/schedules/{id}/send-reminder`

**Example:**
```bash
curl -X POST http://64.23.132.106:82/schedules/1/send-reminder \
  -H "Cookie: your-session-cookie" \
  -H "X-CSRF-TOKEN: your-csrf-token"
```

Or from your frontend:
```javascript
// In your React/Vue component
const sendReminder = async (scheduleId) => {
  await axios.post(`/schedules/${scheduleId}/send-reminder`);
};
```

## 3. Automatic Email Reminders

The system has TWO automatic email systems:

### A. Reminder Emails (Before Schedule Time)
Sends emails 1 hour before scheduled times to remind users.

### B. Notification Emails (At Schedule Time) ⭐ NEW
Sends emails when the schedule time is reached (automatically at the scheduled time).

### Setup Cron Job

Add this to your server's crontab:

```bash
* * * * * cd /path-to-your-project && php artisan schedule:run >> /dev/null 2>&1
```

To edit crontab:
```bash
crontab -e
```

**Important**: The cron job must run every minute for the "at schedule time" notifications to work properly.

### Test the Commands

**Test reminder command (1 hour before):**
```bash
php artisan schedules:send-reminders --hours=1
```

**Test notification command (at schedule time):**
```bash
php artisan schedules:send-notifications
```

**Dry run (see what would be sent without actually sending):**
```bash
php artisan schedules:send-reminders --hours=1 --dry-run
php artisan schedules:send-notifications --dry-run
```

### Requirements for Automatic Reminders

**For reminder emails (1 hour before):**
1. Have `status` = 'active'
2. Have an `assigned_to` user
3. Have a `start_date` in the future
4. Be within the reminder window (default: 1 hour before)

**For notification emails (at schedule time):**
1. Have `status` = 'active'
2. Have an `assigned_to` user
3. Have `start_date` matching today
4. Have `scheduled_time` within a 5-minute window of current time (or no time for all-day schedules)
5. Not have sent a notification yet (or be recurring)

### How It Works

1. **Reminder System**: Runs every hour, checks for schedules due in 1 hour, sends reminder emails
2. **Notification System**: Runs every minute, checks for schedules that are due NOW (within 5-minute window), sends notification emails

The notification system uses a 5-minute window to account for cron job timing variations and ensure emails are sent even if the cron runs slightly off-schedule.

## 4. Check Email Logs

If emails are being logged instead of sent, check:

```bash
tail -f storage/logs/laravel.log
```

Or check the log file:
```bash
cat storage/logs/laravel.log | grep -i "mail\|email\|schedule"
```

## 5. Verify Schedule Configuration

Check if your schedule has the required fields:

1. **Assigned User**: The schedule must have `assigned_to` set
2. **User Email**: The assigned user must have an email address
3. **Status**: Should be 'active' for automatic reminders
4. **Start Date**: Must be in the future

### Check via Tinker

```bash
php artisan tinker
```

```php
$schedule = App\Models\Schedule::find(1);
$schedule->assignedTo; // Should not be null
$schedule->assignedTo->email; // Should have an email
$schedule->status; // Should be 'active'
```

## 6. Common Issues and Solutions

### Issue: Emails go to spam
**Solution**: 
- Configure SPF, DKIM, and DMARC records for your domain
- Use a reputable email service (SendGrid, Mailgun, etc.)
- Ensure `MAIL_FROM_ADDRESS` matches your domain

### Issue: "Connection timeout" error
**Solution**:
- Check firewall settings
- Verify SMTP port (587 for TLS, 465 for SSL)
- Check if your server allows outbound SMTP connections

### Issue: "Authentication failed" error
**Solution**:
- Verify username and password
- For Gmail, use App Password, not regular password
- Check if 2FA is enabled (required for Gmail App Passwords)

### Issue: Emails logged but not sent
**Solution**:
- Check `MAIL_MAILER` in `.env` (should be 'smtp', not 'log')
- Run `php artisan config:clear`
- Restart your application

### Issue: No emails when viewing schedule
**Solution**:
- Emails are NOT automatically sent when viewing a schedule
- Use the new "Send Reminder" feature to manually send
- Or wait for automatic reminders (1 hour before schedule)

## 7. Testing Email Configuration

Create a test route to verify email works:

```php
// In routes/web.php (temporary, remove after testing)
Route::get('/test-email', function() {
    try {
        Mail::raw('This is a test email from Ellongwani Farm', function($message) {
            $message->to('your-email@example.com')
                    ->subject('Test Email');
        });
        return 'Email sent successfully!';
    } catch (\Exception $e) {
        return 'Error: ' . $e->getMessage();
    }
});
```

Then visit: `http://64.23.132.106:82/test-email`

## 8. Frontend Integration

To add a "Send Reminder" button to your schedule detail page:

### React/Inertia Example

```jsx
// In your Schedules/Show.jsx component
import { router } from '@inertiajs/react';

const sendReminder = () => {
  router.post(`/schedules/${schedule.id}/send-reminder`, {}, {
    preserveScroll: true,
    onSuccess: () => {
      // Show success message
    },
    onError: (errors) => {
      // Show error message
    }
  });
};

// In your JSX
<button onClick={sendReminder} className="btn btn-primary">
  Send Reminder Email
</button>
```

## 9. Monitoring

Monitor email sending:

1. **Check Laravel logs**:
```bash
tail -f storage/logs/laravel.log | grep -i "mail\|schedule"
```

2. **Check database**:
```sql
SELECT * FROM schedules 
WHERE last_reminder_sent_at IS NOT NULL 
ORDER BY last_reminder_sent_at DESC;
```

3. **Check notification table**:
```sql
SELECT * FROM notifications 
WHERE type LIKE '%schedule%' 
ORDER BY created_at DESC;
```

## Summary

1. ✅ Configure email in `.env` file
2. ✅ Clear config cache: `php artisan config:clear`
3. ✅ Test email: Use the test route or tinker
4. ✅ Setup cron job for automatic reminders
5. ✅ Use manual "Send Reminder" feature for immediate emails
6. ✅ Check logs if emails aren't being sent
7. ✅ Verify schedule has assigned user with email

## Support

If you continue to have issues:
1. Check `storage/logs/laravel.log` for error messages
2. Verify email configuration with your email provider
3. Test email sending manually using tinker
4. Check if cron job is running: `php artisan schedule:list`

