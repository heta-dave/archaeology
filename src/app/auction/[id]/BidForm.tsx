'use client'

import { useActionState, useState, useEffect } from 'react'
import { placeBid } from '../actions'

interface BidFormProps {
    artifactId: string
    minBid: number
    currentBid: number
}

export default function BidForm({ artifactId, minBid, currentBid }: BidFormProps) {
    const [state, formAction, isPending] = useActionState(placeBid, { message: '', errors: {} })
    const [showSuccess, setShowSuccess] = useState(false)
    const [bidAmount, setBidAmount] = useState('')

    // Calculate suggested bid (current bid + 10% or minimum increment)
    const suggestedBid = Math.max(currentBid * 1.1, currentBid + 100, minBid)

    // Handle successful bid
    useEffect(() => {
        if (state.message === 'success' && !showSuccess) {
            setShowSuccess(true)
            setBidAmount('')
            setTimeout(() => {
                setShowSuccess(false)
            }, 3000)
        }
    }, [state.message, showSuccess])

    return (
        <div className="card">
            <h3 className="text-xl font-semibold mb-4">Place Your Bid</h3>

            {showSuccess ? (
                <div className="bg-status-success/10 border border-status-success/20 rounded-sm p-4">
                    <p className="text-status-success text-center">Bid placed successfully! 🎉</p>
                </div>
            ) : (
                <form action={formAction} className="space-y-4">
                    <input type="hidden" name="artifactId" value={artifactId} />

                    <div>
                        <label htmlFor="bidAmount" className="label">
                            Your Bid Amount ($)
                        </label>
                        <input
                            type="number"
                            name="bidAmount"
                            id="bidAmount"
                            min={Math.max(minBid, currentBid + 1)}
                            step="0.01"
                            required
                            className="input"
                            placeholder={`Minimum: $${Math.max(minBid, currentBid + 1).toLocaleString()}`}
                            value={bidAmount}
                            onChange={(e) => setBidAmount(e.target.value)}
                        />
                        {state?.errors?.bidAmount && (
                            <p className="text-sm text-status-error mt-1">{state.errors.bidAmount}</p>
                        )}
                        <p className="text-xs text-text-secondary mt-1">
                            Suggested bid: ${suggestedBid.toLocaleString()}
                        </p>
                    </div>

                    {/* Quick bid buttons */}
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setBidAmount(suggestedBid.toString())}
                            className="flex-1 px-3 py-2 text-sm border border-border-medium rounded-sm hover:bg-bg-secondary transition-colors"
                        >
                            Suggested Bid
                        </button>
                        <button
                            type="button"
                            onClick={() => setBidAmount((currentBid + 500).toString())}
                            className="flex-1 px-3 py-2 text-sm border border-border-medium rounded-sm hover:bg-bg-secondary transition-colors"
                        >
                            +$500
                        </button>
                        <button
                            type="button"
                            onClick={() => setBidAmount((currentBid + 1000).toString())}
                            className="flex-1 px-3 py-2 text-sm border border-border-medium rounded-sm hover:bg-bg-secondary transition-colors"
                        >
                            +$1000
                        </button>
                    </div>

                    {state?.message && state.message !== 'success' && (
                        <div className="bg-status-error/10 border border-status-error/20 rounded-sm p-3">
                            <p className="text-status-error text-sm">{state.message}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn-primary w-full"
                        disabled={isPending}
                    >
                        {isPending ? 'Placing Bid...' : 'Place Bid'}
                    </button>
                </form>
            )}
        </div>
    )
}
