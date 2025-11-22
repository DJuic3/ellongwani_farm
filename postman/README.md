# Ellongwani Farm API - Postman Collection

This directory contains Postman collection files for testing the Ellongwani Farm API.

## Files

1. **Ellongwani_Farm_API.postman_collection.json** - Main API collection with all endpoints
2. **Ellongwani_Farm_API.postman_environment.json** - Environment variables for local development

## Import Instructions

### Option 1: Import Collection and Environment

1. Open Postman
2. Click **Import** button (top left)
3. Select both files:
   - `Ellongwani_Farm_API.postman_collection.json`
   - `Ellongwani_Farm_API.postman_environment.json`
4. Click **Import**

### Option 2: Import Collection Only

1. Open Postman
2. Click **Import** button
3. Select `Ellongwani_Farm_API.postman_collection.json`
4. Click **Import**

## Setup

1. After importing, select the **Ellongwani Farm API - Local** environment (top right)
2. Update the `base_url` variable if your server is running on a different URL
3. Start with the **Authentication > Login** request
4. The login request automatically saves the token to environment variables
5. All other requests will use the saved token automatically

## Environment Variables

The collection uses these environment variables:

- `base_url` - API base URL (default: `http://127.0.0.1:8000`)
- `auth_token` - Authentication token (auto-set after login)
- `farm_id` - Current farm ID (auto-set after login)
- `user_id` - User ID (auto-set after login)
- `$isoTimestamp` - Auto-generated ISO timestamp for `X-Client-Time` header

## Collection Structure

### Authentication
- Login (auto-saves token)
- Get Authenticated User
- Logout
- Logout All Devices

### Profile
- Get Profile

### Sales
- Get All Sales (with filters)
- Get Sale by ID

### Transactions
- Get All Transactions (with filters)
- Get Transaction by ID

### Accounts
- Get All Accounts
- Get Account by ID (with transactions)

### Payments
- Get All Payments (with filters)
- Get Payment by ID

### Staff
- Get All Staff (with filters)
- Get Staff by ID

### Customers
- Get All Customers (with filters)
- Get Customer by ID

### Suppliers
- Get All Suppliers (with filters)
- Get Supplier by ID

### Weather
- Get Weather Data (includes Midlands weather + farm records)
- Get Weather Record by ID

### Notifications
- Get All Notifications
- Get Unread Count
- Get Unread Notifications
- Mark Notification as Read
- Mark All Notifications as Read

### Reports
- Get All Reports
- Get Sales Reports
- Get Financial Reports

## Usage Tips

1. **Start with Login**: Always run the Login request first to get your authentication token
2. **Check Headers**: All authenticated requests automatically include:
   - `Authorization: Bearer {{auth_token}}`
   - `X-Client-Time: {{$isoTimestamp}}`
3. **Query Parameters**: Many requests have optional query parameters. Enable/disable them in the request URL
4. **Pagination**: Most list endpoints support `per_page` parameter (max 100)
5. **Date Filters**: Use ISO date format (YYYY-MM-DD) for date filters

## Testing Workflow

1. Import collection and environment
2. Select the environment
3. Run **Authentication > Login** with valid credentials
4. Token is automatically saved
5. Test any other endpoint - they all use the saved token
6. When done, run **Authentication > Logout** to revoke the token

## Notes

- All requests that require authentication will automatically use the saved token
- The `X-Client-Time` header is automatically generated for each request
- The login request automatically extracts and saves the token, farm_id, and user_id from the response
- Make sure your Laravel API server is running before testing

