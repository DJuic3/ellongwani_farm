# Farm Management System

A comprehensive farm management system built with Laravel 12, Inertia.js, React 19, TypeScript, and shadcn/ui.

## Features

### Livestock Management
- Animal ID and tracking with auto-generated IDs
- Health status and medical history
- Feeding and nutrition plans
- Breeding and reproduction records
- Weight and growth monitoring
- Milk, egg, or meat production tracking

### Horticulture Management
- Crop type and location tracking
- Planting and harvest dates
- Soil health and nutrient management
- Irrigation scheduling and water usage
- Pest and disease monitoring
- Yield tracking and forecasting

### Financial Management
- Financial tracking (income, expenses, profits)
- Budgeting and forecasting
- Invoicing and payment processing
- Expense categorization
- Bank reconciliation ready

### Staff Management
- Employee profiles (contact info, roles, permissions)
- Attendance tracking
- Wage management (salary, hourly, piecework)
- Leave management (vacation, sick leave)

### Additional Features
- Multi-tenancy (multiple farms)
- Suppliers and Customers management
- Equipment tracking and maintenance
- Inventory management
- Weather tracking
- IoT sensor integration ready
- Task and schedule management
- Alert system (email, SMS, in-app)
- Market price tracking
- QuickBooks integration skeleton
- Payment processing (Stripe, PayPal ready)

## Tech Stack

- **Backend**: Laravel 12.x
- **Frontend**: React 19 with TypeScript
- **UI Framework**: shadcn/ui (Radix UI + Tailwind CSS v4)
- **Database**: MySQL
- **Authentication**: Laravel Breeze
- **Permissions**: Spatie Laravel Permission
- **Real-time**: Pusher (WebSockets)
- **Charts**: Recharts

## Installation

### Prerequisites
- PHP 8.2+
- Composer
- Node.js 18+
- MySQL 8.0+
- NPM or Yarn

### Setup Steps

1. **Clone the repository**
   ```bash
   cd "ELLONGWANI FARM"
   ```

2. **Install PHP dependencies**
   ```bash
   composer install
   ```

3. **Install Node dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

4. **Configure environment**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

5. **Update `.env` file with your database credentials:**
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=farm_management
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   ```

6. **Run migrations**
   ```bash
   php artisan migrate
   ```

7. **Seed the database**
   ```bash
   php artisan db:seed
   ```

8. **Build assets**
   ```bash
   npm run build
   ```

9. **Start development server**
   ```bash
   # Terminal 1: Laravel
   php artisan serve
   
   # Terminal 2: Vite
   npm run dev
   ```

## Default Login Credentials

After seeding, you can login with:

- **Admin**: admin@ellongwani.com / password
- **Manager**: manager@ellongwani.com / password
- **Staff**: staff@ellongwani.com / password

## Project Structure

```
├── app/
│   ├── Models/          # Eloquent models
│   ├── Services/        # Business logic services
│   └── Http/
│       └── Controllers/  # Inertia controllers
├── database/
│   ├── migrations/      # Database migrations
│   └── seeders/         # Database seeders
├── resources/
│   ├── js/
│   │   ├── components/  # React components
│   │   │   └── ui/      # shadcn/ui components
│   │   ├── Pages/       # Inertia pages
│   │   └── lib/         # Utilities
│   └── css/
│       └── app.css      # Tailwind CSS
└── routes/
    └── web.php          # Application routes
```

## Key Features Implementation

### Multi-Tenancy
- Each user can belong to multiple farms
- Users have a `current_farm_id` for context switching
- Farm-specific permissions via pivot table

### Auto-Generated Animal IDs
- Format: `FARM-TYPE-000001`
- Automatically generated on animal creation

### Currency Support
- Supports USD, ZAR, ZIG
- Configurable per farm

### Unit System
- Supports metric and imperial
- Configurable per farm

## Next Steps

1. **Configure Broadcasting** (for WebSockets)
   - Add Pusher credentials to `.env`
   - Or use Laravel Reverb for local development

2. **Configure File Storage**
   - Set up storage for animal/crop images
   - Configure S3 or local storage

3. **Set up Payment Gateways**
   - Add Stripe/PayPal credentials
   - Configure webhooks

4. **Configure QuickBooks Integration**
   - Add QuickBooks API credentials
   - Set up OAuth flow

5. **Set up Email/SMS**
   - Configure mail driver
   - Add SMS provider credentials (Twilio, etc.)

6. **Configure Weather API** (Optional - for Midlands weather dashboard)
   - Get a free API key from [OpenWeatherMap](https://openweathermap.org/api)
   - Add to `.env`:
     ```env
     WEATHER_API_KEY=your_openweathermap_api_key
     WEATHER_MIDLANDS_LAT=-19.0  # Optional: override default coordinates
     WEATHER_MIDLANDS_LON=29.0   # Optional: override default coordinates
     ```
   - The weather dashboard will show Midlands region weather data
   - If no API key is set, the dashboard will gracefully hide (no errors)

## Development

### Running Tests
```bash
php artisan test
```

### Code Style
```bash
./vendor/bin/pint
```

### Building for Production
```bash
npm run build
php artisan optimize
```

## License

This project is proprietary software.

## Support

For issues and questions, please contact the development team.
