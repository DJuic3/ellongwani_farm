<?php

namespace App\Observers;

use App\Models\EmployeeAuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

class EmployeeAuditObserver
{
    private string $modelType;

    /**
     * @var array<int, array<string, mixed>>
     */
    private array $originalSnapshots = [];

    public function __construct(string $modelType)
    {
        $this->modelType = $modelType;
    }

    public function created(Model $model): void
    {
        $this->log(
            model: $model,
            action: 'created',
            description: 'Created ' . $this->modelType . ' record'
        );
    }

    public function updating(Model $model): void
    {
        $this->originalSnapshots[spl_object_id($model)] = $model->getOriginal();
    }

    public function updated(Model $model): void
    {
        $snapshotKey = spl_object_id($model);
        $original = $this->originalSnapshots[$snapshotKey] ?? [];
        unset($this->originalSnapshots[$snapshotKey]);

        $ignoredFields = ['updated_at'];
        foreach ($model->getChanges() as $field => $newValue) {
            if (in_array($field, $ignoredFields, true)) {
                continue;
            }

            $oldValue = $original[$field] ?? null;

            $this->log(
                model: $model,
                action: 'updated',
                fieldName: $field,
                oldValue: $this->stringify($oldValue),
                newValue: $this->stringify($newValue),
                description: 'Updated ' . $this->modelType . ' field: ' . $field
            );
        }
    }

    public function deleted(Model $model): void
    {
        $this->log(
            model: $model,
            action: 'deleted',
            description: 'Deleted ' . $this->modelType . ' record'
        );
    }

    private function log(
        Model $model,
        string $action,
        ?string $fieldName = null,
        ?string $oldValue = null,
        ?string $newValue = null,
        ?string $description = null
    ): void {
        if (app()->runningInConsole()) {
            return;
        }

        $farmId = (int) ($model->farm_id ?? 0);
        $staffId = (int) ($model->staff_id ?? 0);

        if ($farmId <= 0 || $staffId <= 0) {
            return;
        }

        EmployeeAuditLog::create([
            'farm_id' => $farmId,
            'staff_id' => $staffId,
            'model_type' => $this->modelType,
            'model_id' => (int) $model->getKey(),
            'action' => $action,
            'field_name' => $fieldName,
            'old_value' => $oldValue,
            'new_value' => $newValue,
            'description' => $description,
            'changed_by' => Auth::id(),
            'ip_address' => request()?->ip(),
            'user_agent' => request()?->userAgent(),
        ]);
    }

    private function stringify(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        if (is_bool($value)) {
            return $value ? 'true' : 'false';
        }

        if (is_scalar($value)) {
            return (string) $value;
        }

        $encoded = json_encode($value);

        return $encoded === false ? null : $encoded;
    }
}
