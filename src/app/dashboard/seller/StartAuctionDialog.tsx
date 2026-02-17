'use client'

import { useActionState, useState } from 'react'
import { startAuction } from './actions'

interface StartAuctionDialogProps {
    artifactId: string
    artifactTitle: string
    onClose: () => void
}

export default function StartAuctionDialog({ artifactId, artifactTitle, onClose }: StartAuctionDialogProps) {
    const [state, formAction, isPending] = useActionState(startAuction, { message: '', errors: {} })
    const [showSuccess, setShowSuccess] = useState(false)

    // Handle successful auction start
    if (state.message === 'success' && !showSuccess) {
        setShowSuccess(true)
        setTimeout(() => {
            onClose()
        }, 1500)
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="card max-w-md w-full">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold">Start Auction</h2>
                    <button
                        onClick={onClose}
                        className="text-text-secondary hover:text-text-primary"
                        disabled={isPending}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {showSuccess ? (
                    <div className="bg-status-success/10 border border-status-success/20 rounded-sm p-4 text-center">
                        <p className="text-status-success">Auction started successfully!</p>
                    </div>
                ) : (
                    <>
                        <p className="text-text-secondary mb-6">
                            Start an auction for <span className="text-accent-gold font-medium">{artifactTitle}</span>
                        </p>

                        <form action={formAction} className="space-y-6">
                            <input type="hidden" name="artifactId" value={artifactId} />

                            <div>
                                <label htmlFor="startingPrice" className="label">
                                    Starting Price ($)
                                </label>
                                <input
                                    type="number"
                                    name="startingPrice"
                                    id="startingPrice"
                                    min="0"
                                    step="0.01"
                                    required
                                    className="input"
                                    placeholder="1000.00"
                                />
                                {state?.errors?.startingPrice && (
                                    <p className="text-sm text-status-error mt-1">{state.errors.startingPrice}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="durationDays" className="label">
                                    Auction Duration (days)
                                </label>
                                <select
                                    name="durationDays"
                                    id="durationDays"
                                    required
                                    className="input"
                                    defaultValue="7"
                                >
                                    <option value="3">3 days</option>
                                    <option value="7">7 days</option>
                                    <option value="14">14 days</option>
                                    <option value="30">30 days</option>
                                </select>
                                {state?.errors?.durationDays && (
                                    <p className="text-sm text-status-error mt-1">{state.errors.durationDays}</p>
                                )}
                            </div>

                            {state?.message && state.message !== 'success' && (
                                <div className="bg-status-error/10 border border-status-error/20 rounded-sm p-3">
                                    <p className="text-status-error text-sm">{state.message}</p>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 px-4 py-2 border border-border-medium rounded-sm text-text-secondary hover:bg-bg-secondary transition-colors"
                                    disabled={isPending}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 btn-primary"
                                    disabled={isPending}
                                >
                                    {isPending ? 'Starting...' : 'Start Auction'}
                                </button>
                            </div>
                        </form>
                    </>
                )}
            </div>
        </div>
    )
}
