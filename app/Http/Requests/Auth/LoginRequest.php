<?php

namespace App\Http\Requests\Auth;

use App\Services\TimeOffsetService;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\Rule|array|string>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
            'client_time' => ['required', 'string'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'client_time.required' => 'Client time is required. Please refresh the page and try again.',
        ];
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        // Get client time from header if not in request body
        if (!$this->has('client_time')) {
            $clientTime = $this->header('X-Client-Time') ?: now()->toIso8601String();
            $this->merge(['client_time' => $clientTime]);
        }
    }

    /**
     * Configure the validator instance.
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $clientTime = $this->input('client_time');
            
            if (!$clientTime) {
                $validator->errors()->add('client_time', 'Client time is required. Please refresh the page and try again.');
                return;
            }

            // Validate client time format
            $clientTimestamp = strtotime($clientTime);
            if ($clientTimestamp === false) {
                $validator->errors()->add('client_time', 'Invalid time format. Please refresh the page and try again.');
                return;
            }

            // Validate year range
            $clientYear = (int) date('Y', $clientTimestamp);
            $currentYear = (int) date('Y');
            if ($clientYear < 2020 || $clientYear > ($currentYear + 1)) {
                $validator->errors()->add('client_time', "System date is invalid (year: {$clientYear}). Please synchronize your system clock and try again.");
                return;
            }

            // Validate time difference
            $serverTimestamp = time();
            $offset = abs($serverTimestamp - $clientTimestamp);
            
            if ($offset > TimeOffsetService::MAX_LOGIN_OFFSET) {
                $minutes = ceil($offset / 60);
                $validator->errors()->add('client_time', "System time is too far from server time ({$minutes} minutes difference). Please synchronize your system clock and try again.");
            }
        });
    }

    /**
     * Attempt to authenticate the request's credentials.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        if (! Auth::attempt($this->only('email', 'password'), $this->boolean('remember'))) {
            RateLimiter::hit($this->throttleKey());

            throw ValidationException::withMessages([
                'email' => trans('auth.failed'),
            ]);
        }

        RateLimiter::clear($this->throttleKey());

        // Store initial time offset after successful authentication
        $clientTime = $this->input('client_time');
        if ($clientTime && Auth::check()) {
            TimeOffsetService::storeInitialOffset(Auth::id(), $clientTime);
        }
    }

    /**
     * Ensure the login request is not rate limited.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function ensureIsNotRateLimited(): void
    {
        if (! RateLimiter::tooManyAttempts($this->throttleKey(), 5)) {
            return;
        }

        event(new Lockout($this));

        $seconds = RateLimiter::availableIn($this->throttleKey());

        throw ValidationException::withMessages([
            'email' => trans('auth.throttle', [
                'seconds' => $seconds,
                'minutes' => ceil($seconds / 60),
            ]),
        ]);
    }

    /**
     * Get the rate limiting throttle key for the request.
     */
    public function throttleKey(): string
    {
        return Str::transliterate(Str::lower($this->string('email')).'|'.$this->ip());
    }
}
