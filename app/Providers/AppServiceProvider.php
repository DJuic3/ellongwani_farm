<?php

namespace App\Providers;

use App\Models\AttendanceRecord;
use App\Models\DisciplineRecord;
use App\Models\EmployeeAsset;
use App\Models\EmployeeDocument;
use App\Models\EmployeeEvent;
use App\Models\EmployeeLoan;
use App\Models\ExitClearance;
use App\Models\LeaveRecord;
use App\Models\OnboardingRecord;
use App\Models\PerformanceAppraisal;
use App\Models\SalaryLog;
use App\Models\StaffTrainingRecord;
use App\Models\TravelSubsistence;
use App\Observers\EmployeeAuditObserver;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        AttendanceRecord::observe(new EmployeeAuditObserver('attendance'));
        LeaveRecord::observe(new EmployeeAuditObserver('leave'));
        StaffTrainingRecord::observe(new EmployeeAuditObserver('training'));
        DisciplineRecord::observe(new EmployeeAuditObserver('discipline'));
        SalaryLog::observe(new EmployeeAuditObserver('salary_log'));
        EmployeeLoan::observe(new EmployeeAuditObserver('employee_loan'));
        EmployeeAsset::observe(new EmployeeAuditObserver('employee_asset'));
        OnboardingRecord::observe(new EmployeeAuditObserver('onboarding'));
        EmployeeDocument::observe(new EmployeeAuditObserver('employee_document'));
        TravelSubsistence::observe(new EmployeeAuditObserver('travel_subsistence'));
        PerformanceAppraisal::observe(new EmployeeAuditObserver('performance_appraisal'));
        EmployeeEvent::observe(new EmployeeAuditObserver('employee_event'));
        ExitClearance::observe(new EmployeeAuditObserver('exit_clearance'));
    }
}
