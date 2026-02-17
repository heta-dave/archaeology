'use client'

import { useState } from 'react'
import { endAuction } from './actions'
import Image from 'next/image'

interface ArtifactCardProps {
    artifact: any
    onStartAuction: (id: string, title: string) => void
    onArtifactClick: (artifact: any) => void
}

export default function ArtifactCard({ artifact, onStartAuction, onArtifactClick }: ArtifactCardProps) {
    const [isEnding, setIsEnding] = useState(false)

    const handleEndAuction = async (e: React.MouseEvent) => {
        e.stopPropagation() // Prevent card click
        if (!confirm('Are you sure you want to end this auction?')) return

        setIsEnding(true)
        const result = await endAuction(artifact.id)
        setIsEnding(false)

        if (!result.success) {
            alert(result.message)
        }
    }

    const handleStartAuction = (e: React.MouseEvent) => {
        e.stopPropagation() // Prevent card click
        onStartAuction(artifact.id, artifact.title)
    }

    const getStatusBadge = () => {
        if (artifact.status === 'VERIFIED') {
            return 'badge-success'
        } else if (artifact.status === 'PENDING_VERIFICATION') {
            return 'badge-warning'
        } else if (artifact.status === 'LISTED' || artifact.isAuctionActive) {
            return 'badge-gold'
        } else if (artifact.status === 'SOLD') {
            return 'badge-info'
        }
        return 'badge'
    }

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <div
            className="card card-hover cursor-pointer"
            style={{ padding: '1rem', marginBottom: '0.75rem' }}
            onClick={() => onArtifactClick(artifact)}
        >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Image - Fixed size */}
                <div className="md:col-span-2">
                    {artifact.images.length > 0 ? (
                        <div className="aspect-ratio-1-1 bg-bg-tertiary rounded-sm overflow-hidden" style={{ maxWidth: '120px' }}>
                            <Image
                                src={artifact.images[0].url}
                                alt={artifact.title}
                                fill
                                className="image-cover"
                            />
                        </div>
                    ) : (
                        <div className="aspect-ratio-1-1 bg-bg-tertiary rounded-sm flex items-center justify-center" style={{ maxWidth: '120px' }}>
                            <span className="text-text-secondary text-xs">No Image</span>
                        </div>
                    )}
                </div>

                {/* Details */}
                <div className="md:col-span-6 flex flex-col justify-center">
                    <h3 className="text-lg font-semibold text-text-primary" style={{ marginBottom: '0.25rem' }}>
                        {artifact.title}
                    </h3>
                    <p className="text-sm text-text-secondary" style={{ marginBottom: '0.5rem' }}>
                        {artifact.creator ? `by ${artifact.creator}` : 'Unknown artist'}
                        {artifact.year && ` • ${artifact.year}`}
                    </p>

                    <div className="flex flex-wrap gap-3 text-xs">
                        {artifact.certificate && (
                            <div className="flex gap-2">
                                <span className="text-text-secondary">Grade:</span>
                                <span className="text-accent-gold font-semibold">{artifact.certificate.qualityGrade}</span>
                            </div>
                        )}
                        {artifact.certificate && (
                            <div className="flex gap-2">
                                <span className="text-text-secondary">Auth:</span>
                                <span className="text-status-success font-semibold">{artifact.certificate.authenticityScore}</span>
                            </div>
                        )}
                        {artifact.bids.length > 0 && (
                            <div className="flex gap-2">
                                <span className="text-text-secondary">Current Bid:</span>
                                <span className="text-accent-gold font-semibold text-mono">
                                    ${artifact.bids[0].amount.toLocaleString()}
                                </span>
                            </div>
                        )}
                    </div>

                    {artifact.isAuctionActive && artifact.auctionEnd && (
                        <p className="text-xs text-accent-gold" style={{ marginTop: '0.5rem' }}>
                            🕐 Ends: {formatDate(artifact.auctionEnd)}
                        </p>
                    )}
                </div>

                {/* Status and Actions */}
                <div className="md:col-span-4 flex flex-col justify-center items-end gap-2">
                    <span className={`badge ${getStatusBadge()}`}>
                        {artifact.isAuctionActive ? 'AUCTION ACTIVE' : artifact.status}
                    </span>

                    <div className="flex gap-2">
                        {artifact.status === 'VERIFIED' && !artifact.isAuctionActive && (
                            <button
                                onClick={handleStartAuction}
                                className="btn-primary"
                                style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                            >
                                Start Auction
                            </button>
                        )}

                        {artifact.isAuctionActive && (
                            <button
                                onClick={handleEndAuction}
                                disabled={isEnding}
                                className="btn-secondary"
                                style={{
                                    padding: '0.5rem 1rem',
                                    fontSize: '0.875rem',
                                    borderColor: 'var(--status-error)',
                                    color: 'var(--status-error)'
                                }}
                            >
                                {isEnding ? 'Ending...' : 'End Auction'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
