'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { register } from '@/app/lib/actions';

function RegisterButton() {
    const { pending } = useFormStatus();
    return (
        <button className="btn-primary w-full" aria-disabled={pending} disabled={pending}>
            {pending ? 'Recording...' : 'Register Entity'}
        </button>
    );
}

export default function RegisterPage() {
    const [errorMessage, dispatch] = useActionState(register, undefined);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
            <div className="card w-full max-w-md space-y-8">
                <div>
                    <h1 className="text-center text-4xl mb-2">Entity Registration</h1>
                    <p className="text-center text-text-secondary text-sm">
                        Join the preservation archive system
                    </p>
                </div>

                <form action={dispatch} className="space-y-6">
                    <div className="space-y-2">
                        <label htmlFor="name" className="label">
                            Full Name / Entity Name
                        </label>
                        <input
                            className="input"
                            type="text"
                            name="name"
                            id="name"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="email" className="label">
                            Electronic Mail
                        </label>
                        <input
                            className="input"
                            type="email"
                            name="email"
                            id="email"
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

                    <div className="space-y-2">
                        <label htmlFor="role" className="label">
                            Role Designation
                        </label>
                        <select className="input" name="role" id="role" required defaultValue="">
                            <option value="" disabled>Select Designation</option>
                            <option value="SELLER">Seller / Bidder</option>
                            <option value="EXPERT">Expert Verifier</option>
                            <option value="INSURER">Insurance Company</option>
                            <option value="PUBLIC">Public Viewer</option>
                        </select>
                    </div>

                    <div>
                        <RegisterButton />
                    </div>

                    {errorMessage && (
                        <div className="bg-status-error/10 border border-status-error/20 rounded-sm p-3">
                            <p className="text-status-error text-sm text-center">{errorMessage}</p>
                        </div>
                    )}
                </form>

                <div className="pt-6 border-t border-border-medium text-center space-y-2">
                    <p className="text-text-secondary text-sm">Already registered?</p>
                    <a href="/login" className="text-accent-gold hover:text-accent-gold-hover font-medium">
                        Authenticate
                    </a>
                </div>
            </div>
        </div>
    );
}
