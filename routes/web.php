<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Farm\FarmController;
use App\Http\Controllers\Farm\FarmSwitchController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'auth' => [
            'user' => auth()->user(),
        ],
    ]);
})->name('welcome');

Route::get('/dashboard', [App\Http\Controllers\DashboardController::class, 'index'])
    ->middleware(['auth', 'verified', 'password.changed', 'activity.log'])
    ->name('dashboard');

Route::middleware(['auth', 'password.changed', 'activity.log'])->group(function () {
    Route::get('/farms', [FarmController::class, 'index'])->name('farms.index');
    Route::get('/farms/create', [FarmController::class, 'create'])->name('farms.create');
    Route::post('/farms', [FarmController::class, 'store'])->name('farms.store');
    Route::get('/farms/{farm}/edit', [FarmController::class, 'edit'])->name('farms.edit');
    Route::put('/farms/{farm}', [FarmController::class, 'update'])->name('farms.update');
    Route::get('/farms/{farm}', [FarmController::class, 'show'])->name('farms.show');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::post('/current-farm', FarmSwitchController::class)->name('farms.switch');
    
    // Livestock Routes
    Route::post('animals/reorder', [App\Http\Controllers\Livestock\AnimalController::class, 'reorder'])->name('animals.reorder');
    Route::resource('animals', App\Http\Controllers\Livestock\AnimalController::class);
    Route::resource('health-records', App\Http\Controllers\Livestock\HealthRecordController::class);
    Route::resource('feeding-records', App\Http\Controllers\Livestock\FeedingRecordController::class);
    Route::resource('breeding-records', App\Http\Controllers\Livestock\BreedingRecordController::class);
    Route::resource('weight-records', App\Http\Controllers\Livestock\WeightRecordController::class);
    Route::get('production-records/import', [App\Http\Controllers\Livestock\ProductionRecordController::class, 'import'])
        ->name('production-records.import');
    Route::post('production-records/import', [App\Http\Controllers\Livestock\ProductionRecordController::class, 'processImport'])
        ->name('production-records.import.process');
    Route::get('production-records/egg-log', [App\Http\Controllers\Livestock\ProductionRecordController::class, 'eggLog'])
        ->name('production-records.egg-log');
    Route::get('production-records/mortality-log', [App\Http\Controllers\Livestock\ProductionRecordController::class, 'mortalityLog'])
        ->name('production-records.mortality-log');
    Route::resource('production-records', App\Http\Controllers\Livestock\ProductionRecordController::class);
    
    // Horticulture Routes
    Route::resource('crops', App\Http\Controllers\Horticulture\CropController::class);
    Route::resource('plantings', App\Http\Controllers\Horticulture\PlantingController::class);
    Route::resource('soil-health', App\Http\Controllers\Horticulture\SoilHealthController::class);
    Route::resource('irrigation', App\Http\Controllers\Horticulture\IrrigationController::class);
    Route::resource('pest-disease', App\Http\Controllers\Horticulture\PestDiseaseController::class);
    Route::resource('yield-records', App\Http\Controllers\Horticulture\YieldController::class);
    
    // Financial Routes
    Route::resource('transactions', App\Http\Controllers\Financial\TransactionController::class);
    Route::resource('budgets', App\Http\Controllers\Financial\BudgetController::class);
    Route::resource('invoices', App\Http\Controllers\Financial\InvoiceController::class);
    Route::resource('accounts', App\Http\Controllers\Financial\AccountController::class);
    Route::get('journal-entries', [App\Http\Controllers\Financial\JournalEntryController::class, 'index'])->name('journal-entries.index');
    Route::get('journal-entries/create', [App\Http\Controllers\Financial\JournalEntryController::class, 'create'])->name('journal-entries.create');
    Route::post('journal-entries', [App\Http\Controllers\Financial\JournalEntryController::class, 'store'])->name('journal-entries.store');
    Route::get('journal-entries/{journalEntry}', [App\Http\Controllers\Financial\JournalEntryController::class, 'show'])->name('journal-entries.show');
    Route::get('financial-statements/trial-balance', [App\Http\Controllers\Financial\FinancialStatementController::class, 'trialBalance'])->name('financial-statements.trial-balance');
    Route::get('financial-statements/balance-sheet', [App\Http\Controllers\Financial\FinancialStatementController::class, 'balanceSheet'])->name('financial-statements.balance-sheet');
    Route::get('financial-statements/income-statement', [App\Http\Controllers\Financial\FinancialStatementController::class, 'incomeStatement'])->name('financial-statements.income-statement');
    
    // Payments routes - import routes must come before resource route
    Route::get('payments/import', [App\Http\Controllers\Financial\PaymentController::class, 'import'])->name('payments.import');
    Route::post('payments/import', [App\Http\Controllers\Financial\PaymentController::class, 'processImport'])->name('payments.import.process');
    Route::resource('payments', App\Http\Controllers\Financial\PaymentController::class);
    
    Route::resource('reconciliations', App\Http\Controllers\Financial\ReconciliationController::class);
    
    // File Upload Routes
    Route::post('/upload', [App\Http\Controllers\FileUploadController::class, 'upload'])->name('upload');
    Route::delete('/upload', [App\Http\Controllers\FileUploadController::class, 'delete'])->name('upload.delete');
    
    // Reports Routes
    Route::get('/reports', [App\Http\Controllers\ReportsController::class, 'index'])->name('reports.index');
    Route::get('/reports/export/{type}', [App\Http\Controllers\ReportsController::class, 'export'])->name('reports.export');
    
    // Staff Routes
    Route::resource('staff', App\Http\Controllers\Staff\StaffController::class);
    Route::post('staff/{staff}/send-email', [App\Http\Controllers\Staff\StaffController::class, 'sendEmail'])->name('staff.send-email');
    Route::post('staff/send-email/{staff}', [App\Http\Controllers\Staff\StaffController::class, 'sendEmail'])->name('staff.send-email.alt');
    Route::post('staff/send-bulk-email', [App\Http\Controllers\Staff\StaffController::class, 'sendBulkEmail'])->name('staff.send-bulk-email');
    Route::get('employee-audit-logs', [App\Http\Controllers\Staff\EmployeeAuditLogController::class, 'index'])->name('employee-audit-logs.index');
    Route::resource('attendance', App\Http\Controllers\Staff\AttendanceController::class);
    Route::resource('leave', App\Http\Controllers\Staff\LeaveController::class);
    Route::resource('training', App\Http\Controllers\Staff\TrainingController::class);
    
    // Position and Department Routes
    Route::post('positions', [App\Http\Controllers\Staff\PositionController::class, 'store'])->name('positions.store');
    Route::post('departments', [App\Http\Controllers\Staff\DepartmentController::class, 'store'])->name('departments.store');
    
    // Company Management Routes
    Route::resource('company-profiles', App\Http\Controllers\Staff\CompanyProfileController::class);
    Route::resource('company-policies', App\Http\Controllers\Staff\CompanyPolicyController::class);
    Route::resource('company-documents', App\Http\Controllers\Staff\CompanyDocumentController::class);
    
    // HR Management Routes
    Route::resource('onboarding', App\Http\Controllers\Staff\OnboardingController::class);
    Route::resource('employee-assets', App\Http\Controllers\Staff\EmployeeAssetController::class);
    Route::resource('employee-loans', App\Http\Controllers\Staff\EmployeeLoanController::class);
    Route::resource('employee-documents', App\Http\Controllers\Staff\EmployeeDocumentController::class);
    Route::resource('salary-logs', App\Http\Controllers\Staff\SalaryLogController::class);
    Route::resource('travel-subsistence', App\Http\Controllers\Staff\TravelSubsistenceController::class);
    Route::resource('performance-appraisals', App\Http\Controllers\Staff\PerformanceAppraisalController::class);
    Route::resource('discipline-records', App\Http\Controllers\Staff\DisciplineRecordController::class);
    Route::resource('employee-events', App\Http\Controllers\Staff\EmployeeEventController::class);
    Route::resource('exit-clearances', App\Http\Controllers\Staff\ExitClearanceController::class);
    
    // Suppliers Routes
    Route::resource('suppliers', App\Http\Controllers\Suppliers\SupplierController::class);
    Route::resource('contracts', App\Http\Controllers\Suppliers\ContractController::class);
    Route::resource('purchase-orders', App\Http\Controllers\Suppliers\PurchaseOrderController::class);
    
    // Customers Routes
    Route::resource('customers', App\Http\Controllers\Customers\CustomerController::class);
    Route::resource('communications', App\Http\Controllers\Customers\CommunicationController::class);
    
    // Equipment Routes
    Route::resource('equipment', App\Http\Controllers\Equipment\EquipmentController::class);
    
    // Inventory Routes
    Route::resource('inventory', App\Http\Controllers\Inventory\InventoryController::class);
    
    // Logistics Routes
    Route::resource('vehicles', App\Http\Controllers\Logistics\VehicleController::class);
    Route::resource('shipments', App\Http\Controllers\Logistics\ShipmentController::class);
    Route::resource('routes', App\Http\Controllers\Logistics\RouteController::class);
    Route::resource('drivers', App\Http\Controllers\Logistics\DriverController::class);
    Route::resource('fuel-records', App\Http\Controllers\Logistics\FuelRecordController::class);
    Route::resource('vehicle-maintenance', App\Http\Controllers\Logistics\VehicleMaintenanceController::class);
    Route::resource('electricity-meters', App\Http\Controllers\Logistics\ElectricityMeterController::class);
    Route::resource('electricity-readings', App\Http\Controllers\Logistics\ElectricityReadingController::class);
    
    // Tasks & Schedules Routes
    Route::resource('tasks', App\Http\Controllers\Tasks\TaskController::class);
    Route::resource('schedules', App\Http\Controllers\Tasks\ScheduleController::class);
    Route::post('/schedules/{schedule}/send-reminder', [App\Http\Controllers\Tasks\ScheduleController::class, 'sendReminder'])->name('schedules.send-reminder');
    
    // Weather Routes
    Route::resource('weather', App\Http\Controllers\Weather\WeatherController::class);
    
    // Market Tracker Routes
    Route::resource('market-trackers', App\Http\Controllers\Market\MarketTrackerController::class);
    
    // Alerts Routes
    Route::resource('alerts', App\Http\Controllers\Alerts\AlertController::class);
    
    // Notification Routes
    Route::get('/notifications', [App\Http\Controllers\NotificationController::class, 'index'])->name('notifications.index');
    Route::get('/api/notifications/unread-count', [App\Http\Controllers\NotificationController::class, 'unreadCount'])->name('notifications.unread-count');
    Route::get('/api/notifications/unread', [App\Http\Controllers\NotificationController::class, 'unread'])->name('notifications.unread');
    Route::post('/api/notifications/{notification}/read', [App\Http\Controllers\NotificationController::class, 'markAsRead'])->name('notifications.mark-as-read');
    Route::post('/api/notifications/mark-all-read', [App\Http\Controllers\NotificationController::class, 'markAllAsRead'])->name('notifications.mark-all-read');
    
    // IoT Sensor Routes
    Route::resource('sensors', App\Http\Controllers\IoT\SensorController::class);
    
    // Admin Routes - Roles & Permissions
    Route::resource('roles', App\Http\Controllers\Admin\RoleController::class);
    Route::resource('permissions', App\Http\Controllers\Admin\PermissionController::class);
    Route::get('user-activity-logs', [App\Http\Controllers\Admin\UserActivityLogController::class, 'index'])
        ->middleware('admin.only')
        ->name('user-activity-logs.index');
    Route::get('user-activity-logs/export', [App\Http\Controllers\Admin\UserActivityLogController::class, 'export'])
        ->middleware('admin.only')
        ->name('user-activity-logs.export');
    
    // POS Routes
    Route::get('/pos', [App\Http\Controllers\POS\PosController::class, 'index'])->name('pos.index');
    Route::get('/pos/search-products', [App\Http\Controllers\POS\PosController::class, 'searchProducts'])->name('pos.search-products');
    Route::get('/pos/product/barcode/{barcode}', [App\Http\Controllers\POS\PosController::class, 'getProductByBarcode'])->name('pos.product.barcode');
    Route::get('/sales/export/stats', [App\Http\Controllers\POS\SaleController::class, 'exportStats'])->name('sales.export');
    Route::get('/sales/import', [App\Http\Controllers\POS\SaleController::class, 'import'])->name('sales.import');
    Route::post('/sales/import', [App\Http\Controllers\POS\SaleController::class, 'processImport'])->name('sales.import.process');
    Route::resource('sales', App\Http\Controllers\POS\SaleController::class);
    Route::get('/sales/{sale}/reprint', [App\Http\Controllers\POS\SaleController::class, 'reprintReceipt'])->name('sales.reprint');
});

require __DIR__.'/auth.php';
