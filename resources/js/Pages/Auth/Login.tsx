import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { data, setData, post, processing, errors, reset, transform } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
        client_time: new Date().toISOString(),
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        transform((formData) => ({
            ...formData,
            client_time: new Date().toISOString(),
        }));

        post(route('login'), {
            onFinish: () => {
                reset('password');
                transform((formData) => formData);
            },
        });
    };

    return (
        <GuestLayout>
            <Head title="Log in" />

            <div className="mb-10 space-y-4 text-center">
                <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                    Access Secure Farm OS
                </div>
                <div className="space-y-2">
                    <h1 className="text-2xl font-semibold text-gray-900">
                        Welcome back to Ellongwani
                    </h1>
                    <p className="text-sm text-gray-500">
                        Track production, sales, and staff performance in one modern control room.
                    </p>
                </div>
            </div>

            {status && (
                <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
                    {status}
                </div>
            )}

            <div className="rounded-3xl border border-gray-100 bg-white/90 p-6 shadow-xl shadow-primary/5 backdrop-blur">
                <form onSubmit={submit} className="space-y-5">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <InputLabel htmlFor="email" value="Email address" className="text-sm font-semibold text-gray-700" />
                            <span className="text-[11px] uppercase tracking-wide text-gray-400">Required</span>
                        </div>
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className="mt-1 block w-full rounded-2xl border-gray-200 bg-gray-50 focus:border-primary focus:ring-primary"
                            autoComplete="username"
                            isFocused={true}
                            placeholder="you@example.com"
                            onChange={(e) => setData('email', e.target.value)}
                        />
                        <InputError message={errors.email} className="text-xs text-red-500" />
                    </div>

                    {errors.client_time && (
                        <div className="space-y-2">
                            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
                                {errors.client_time}
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <InputLabel htmlFor="password" value="Password" className="text-sm font-semibold text-gray-700" />
                            {canResetPassword && (
                                <Link
                                    href={route('password.request')}
                                    className="text-xs font-semibold text-primary hover:underline"
                                >
                                    Forgot password?
                                </Link>
                            )}
                        </div>
                        <TextInput
                            id="password"
                            type="password"
                            name="password"
                            value={data.password}
                            className="mt-1 block w-full rounded-2xl border-gray-200 bg-gray-50 focus:border-primary focus:ring-primary"
                            autoComplete="current-password"
                            placeholder="••••••••"
                            onChange={(e) => setData('password', e.target.value)}
                        />
                        <InputError message={errors.password} className="text-xs text-red-500" />
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-600">
                        <label className="inline-flex items-center gap-2">
                            <Checkbox
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', Boolean(e.target.checked))}
                            />
                            Keep me signed in
                        </label>
                        <span className="text-xs text-gray-400">Multi-factor secured</span>
                    </div>

                    <PrimaryButton
                        className="w-full justify-center rounded-2xl py-3 text-base font-semibold shadow-sm"
                        disabled={processing}
                    >
                        Log in
                    </PrimaryButton>
                </form>

                <div className="mt-6 rounded-2xl bg-primary/5 p-4 text-sm text-gray-600">
                    <p className="font-semibold text-primary">Need help accessing your farm?</p>
                    <p className="mt-1 text-xs text-gray-500">
                        Contact your administrator or email support@ellungwani.farm to reset credentials.
                    </p>
                </div>
            </div>
        </GuestLayout>
    );
}
