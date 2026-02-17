'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { authenticate } from '@/app/lib/actions';
import { useRouter } from 'next/navigation';

function LoginButton() {
    const { pending } = useFormStatus();
    return (
        <button className="btn-primary w-full" aria-disabled={pending} disabled={pending}>
            {pending ? 'Accessing Archives...' : 'Access Archives'}
        </button>
    );
}

export default function LoginPage() {
    const [errorMessage, dispatch] = useActionState(authenticate, undefined);
    const router = useRouter();

    useEffect(() => {
        if (errorMessage === 'success') {
            router.push('/dashboard');
            router.refresh();
        }
    }, [errorMessage, router]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
            <div className="card w-full max-w-md space-y-8">
                <div>
                    <h1 className="text-center text-4xl mb-2">Authentication</h1>
                    <p className="text-center text-text-secondary text-sm">
                        Access the preservation archive system
                    </p>
                </div>

                <form action={dispatch} className="space-y-6">
                    <div className="space-y-2">
                        <label htmlFor="email" className="label">
                            Electronic Mail
                        </label>
                        <input
                            className="input"
                            type="email"
                            name="email"
                            id="email"
                            placeholder="scholar@museum.org"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="password" className="label">
                            Passcode
                        </label>
                        <input
                            className="input"
                            type="password"
                            name="password"
                            id="password"
                            required
                        />
                    </div>

                    <div>
                        <LoginButton />
                    </div>

                    {errorMessage && errorMessage !== 'success' && (
                        <div className="bg-status-error/10 border border-status-error/20 rounded-sm p-3">
                            <p className="text-status-error text-sm text-center">{errorMessage}</p>
                        </div>
                    )}
                </form>

                <div className="pt-6 border-t border-border-medium text-center space-y-2">
                    <p className="text-text-secondary text-sm">Not registered?</p>
                    <a href="/register" className="text-accent-gold hover:text-accent-gold-hover font-medium">
                        Request Access Protocol
                    </a>
                </div>
            </div>
        </div>
    );
}
