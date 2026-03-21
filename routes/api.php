<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public API routes (no authentication required)
Route::prefix('v1')->group(function () {
    // Authentication routes
    Route::post('/login', [AuthController::class, 'login']);
    
    // Public policy routes (markdown files only)
    Route::get('/policies/markdown', [App\Http\Controllers\Api\PolicyController::class, 'markdownIndex']);
    Route::get('/policies/markdown/{type}', [App\Http\Controllers\Api\PolicyController::class, 'markdownShow']);
    
    // Public image routes (website images)
    Route::get('/images', [App\Http\Controllers\Api\ImageController::class, 'index']);
    Route::get('/images/{filename}', [App\Http\Controllers\Api\ImageController::class, 'show'])->where('filename', '.*');
});

// Protected API routes (require authentication)
Route::prefix('v1')->middleware(['auth:sanctum', \App\Http\Middleware\ValidateApiTimeOffset::class, 'activity.log'])->group(function () {
    // User routes
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/logout-all', [AuthController::class, 'logoutAll']);
    
    // Profile routes
    Route::get('/profile', [App\Http\Controllers\Api\ProfileController::class, 'show']);
    
    // Sales routes
    Route::get('/sales', [App\Http\Controllers\Api\SaleController::class, 'index']);
    Route::get('/sales/{id}', [App\Http\Controllers\Api\SaleController::class, 'show']);
    
    // Transactions routes
    Route::get('/transactions', [App\Http\Controllers\Api\TransactionController::class, 'index']);
    Route::get('/transactions/{id}', [App\Http\Controllers\Api\TransactionController::class, 'show']);
    
    // Accounts routes
    Route::get('/accounts', [App\Http\Controllers\Api\AccountController::class, 'index']);
    Route::get('/accounts/{id}', [App\Http\Controllers\Api\AccountController::class, 'show']);
    
    // Payments routes
    Route::get('/payments', [App\Http\Controllers\Api\PaymentController::class, 'index']);
    Route::get('/payments/{id}', [App\Http\Controllers\Api\PaymentController::class, 'show']);
    
    // Staff routes
    Route::get('/staff', [App\Http\Controllers\Api\StaffController::class, 'index']);
    Route::get('/staff/{id}', [App\Http\Controllers\Api\StaffController::class, 'show']);
    
    // Customers routes
    Route::get('/customers', [App\Http\Controllers\Api\CustomerController::class, 'index']);
    Route::get('/customers/{id}', [App\Http\Controllers\Api\CustomerController::class, 'show']);
    
    // Suppliers routes
    Route::get('/suppliers', [App\Http\Controllers\Api\SupplierController::class, 'index']);
    Route::get('/suppliers/{id}', [App\Http\Controllers\Api\SupplierController::class, 'show']);
    
    // Weather routes
    Route::get('/weather', [App\Http\Controllers\Api\WeatherController::class, 'index']);
    Route::get('/weather/{id}', [App\Http\Controllers\Api\WeatherController::class, 'show']);
    
    // Notifications routes
    Route::get('/notifications', [App\Http\Controllers\Api\NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [App\Http\Controllers\Api\NotificationController::class, 'unreadCount']);
    Route::get('/notifications/unread', [App\Http\Controllers\Api\NotificationController::class, 'unread']);
    Route::post('/notifications/{id}/read', [App\Http\Controllers\Api\NotificationController::class, 'markAsRead']);
    Route::post('/notifications/mark-all-read', [App\Http\Controllers\Api\NotificationController::class, 'markAllAsRead']);
    
    // Reports routes
    Route::get('/reports', [App\Http\Controllers\Api\ReportController::class, 'index']);
    
    // Tasks routes
    Route::get('/tasks', [App\Http\Controllers\Api\TaskController::class, 'index']);
    Route::get('/tasks/{id}', [App\Http\Controllers\Api\TaskController::class, 'show']);
    
    // Schedules routes
    Route::get('/schedules', [App\Http\Controllers\Api\ScheduleController::class, 'index']);
    Route::get('/schedules/{id}', [App\Http\Controllers\Api\ScheduleController::class, 'show']);
    
    // Inventory routes
    Route::get('/inventory', [App\Http\Controllers\Api\InventoryController::class, 'index']);
    Route::get('/inventory/{id}', [App\Http\Controllers\Api\InventoryController::class, 'show']);
    
    // Policies routes
    Route::get('/policies', [App\Http\Controllers\Api\PolicyController::class, 'index']);
    Route::get('/policies/{typeOrId}', [App\Http\Controllers\Api\PolicyController::class, 'show']);
    Route::get('/policies/category/{category}', [App\Http\Controllers\Api\PolicyController::class, 'byCategory']);
});

