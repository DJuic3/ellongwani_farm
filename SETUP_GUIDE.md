# Farm Management System - Setup Guide

## Quick Start

### 1. Environment Setup

Update your `.env` file with the following:

```env
# Database
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=farm_management
DB_USERNAME=your_username
DB_PASSWORD=your_password

# Broadcasting (for WebSockets)
BROADCAST_DRIVER=pusher
PUSHER_APP_ID=your_app_id
PUSHER_APP_KEY=your_app_key
PUSHER_APP_SECRET=your_app_secret
PUSHER_APP_CLUSTER=mt1

# Mail Configuration
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=null
MAIL_PASSWORD=null
MAIL_ENCRYPTION=null
MAIL_FROM_ADDRESS="noreply@farm.com"
MAIL_FROM_NAME="${APP_NAME}"

# File Storage
FILESYSTEM_DISK=public
```

### 2. Run Migrations and Seeders

```bash
php artisan migrate
php artisan db:seed
```

### 3. Create Storage Link

```bash
php artisan storage:link
```

### 4. Build Assets

```bash
npm install --legacy-peer-deps
npm run build
```

npm install @headlessui/react


### 5. Start Development Servers

```bash
# Terminal 1: Laravel
php artisan serve

# Terminal 2: Vite
npm run dev
```

## Default Login Credentials

After seeding:
- **Admin**: admin@ellongwani.com / password
- **Manager**: manager@ellongwani.com / password
- **Staff**: staff@ellongwani.com / password

## WebSocket Setup (Pusher)

1. Create a Pusher account at https://pusher.com
2. Create a new app
3. Copy your credentials to `.env`
4. Install Laravel Echo and Pusher JS:

```bash
npm install --save laravel-echo pusher-js
```

5. Create `resources/js/echo.ts`:

```typescript
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

window.Echo = new Echo({
    broadcaster: 'pusher',
    key: import.meta.env.VITE_PUSHER_APP_KEY,
    cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
    forceTLS: true
});
```

6. Import in `resources/js/app.tsx`:

```typescript
import './echo';
```

## Payment Gateway Setup

### Stripe

1. Get API keys from https://stripe.com
2. Add to `.env`:

```env
STRIPE_KEY=your_publishable_key
STRIPE_SECRET=your_secret_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
```

3. Install Stripe PHP SDK:

```bash
composer require stripe/stripe-php
```

### PayPal

1. Get credentials from https://developer.paypal.com
2. Add to `.env`:

```env
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_CLIENT_SECRET=your_client_secret
PAYPAL_MODE=sandbox
```

3. Install PayPal SDK:

```bash
composer require paypal/rest-api-sdk-php
```

## QuickBooks Integration

1. Create a QuickBooks app at https://developer.intuit.com
2. Get OAuth credentials
3. Add to `.env`:

```env
QUICKBOOKS_CLIENT_ID=your_client_id
QUICKBOOKS_CLIENT_SECRET=your_client_secret
QUICKBOOKS_REDIRECT_URI=your_redirect_uri
QUICKBOOKS_ENVIRONMENT=sandbox
```

4. Implement OAuth flow in `QuickBooksService`

## SMS Notifications (Twilio)

1. Get credentials from https://www.twilio.com
2. Add to `.env`:

```env
TWILIO_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_phone_number
```

3. Install Twilio SDK:

```bash
composer require twilio/sdk
```

## File Uploads

Files are stored in `storage/app/public/uploads/` by default. Make sure:

1. Storage link is created: `php artisan storage:link`
2. Permissions are set correctly on `storage/` directory
3. For production, consider using S3:

```env
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=your_bucket
```

## Production Deployment

1. Optimize autoloader:
```bash
composer install --optimize-autoloader --no-dev
```

2. Cache configuration:
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

3. Build assets:
```bash
npm run build
```

4. Run migrations:
```bash
php artisan migrate --force
```

## Troubleshooting

### Migration Errors
- Ensure MySQL is running
- Check database credentials in `.env`
- Run `php artisan migrate:fresh` if needed (WARNING: deletes all data)

### Asset Build Errors
- Delete `node_modules` and `package-lock.json`
- Run `npm install --legacy-peer-deps` again
- Check Node.js version (18+ required)

### Permission Errors
- Set correct permissions on `storage/` and `bootstrap/cache/`
- On Linux: `chmod -R 775 storage bootstrap/cache`

