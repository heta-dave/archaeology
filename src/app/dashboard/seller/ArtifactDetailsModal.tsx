'use client'

import Image from 'next/image'
import { useEffect } from 'react'

interface ArtifactDetailsModalProps {
    artifact: any
    onClose: () => void
}

export default function ArtifactDetailsModal({ artifact, onClose }: ArtifactDetailsModalProps) {
    // Close on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handleEscape)
        return () => window.removeEventListener('keydown', handleEscape)
    }, [onClose])

    // Prevent body scroll when modal is open
    useEffect(() => {
        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = 'unset'
        }
    }, [])

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
            onClick={onClose}
        >
            <div
                className="card relative max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                style={{ padding: '2rem' }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-text-secondary hover:text-text-primary text-2xl font-bold"
                    style={{ width: '32px', height: '32px', lineHeight: '32px' }}
                >
                    ×
                </button>

                {/* Header */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <p className="text-xs text-text-secondary text-uppercase" style={{ marginBottom: '0.25rem' }}>
                        {artifact.creator || 'Unknown Artist'}
                        {artifact.year && ` • ${artifact.year}`}
                    </p>
                    <h2 className="heading-xl" style={{ marginBottom: '0.5rem' }}>{artifact.title}</h2>
                    <div className="flex gap-2">
                        <span className={`badge ${artifact.status === 'VERIFIED' ? 'badge-success' :
                                artifact.status === 'PENDING_VERIFICATION' ? 'badge-warning' :
                                    artifact.isAuctionActive ? 'badge-gold' :
                                        artifact.status === 'SOLD' ? 'badge-info' : 'badge'
                            }`}>
                            {artifact.isAuctionActive ? 'AUCTION ACTIVE' : artifact.status}
                        </span>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Images */}
                    <div>
                        {artifact.images.length > 0 ? (
                            <>
                                <div className="aspect-ratio-1-1 bg-bg-tertiary rounded-sm overflow-hidden" style={{ marginBottom: '1rem' }}>
                                    <Image
                                        src={artifact.images[0].url}
                                        alt={artifact.title}
                                        fill
                                        className="image-contain"
                                    />
                                </div>
                                {artifact.images.length > 1 && (
                                    <div className="grid grid-cols-4 gap-2">
                                        {artifact.images.slice(1, 5).map((img: any, idx: number) => (
                                            <div key={idx} className="aspect-ratio-1-1 bg-bg-tertiary rounded-sm overflow-hidden">
                                                <Image
                                                    src={img.url}
                                                    alt={`${artifact.title} ${idx + 2}`}
                                                    fill
                                                    className="image-cover"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="aspect-ratio-1-1 bg-bg-tertiary rounded-sm flex items-center justify-center">
                                <span className="text-text-secondary">No Images</span>
                            </div>
                        )}
                    </div>

                    {/* Details */}
                    <div>
                        {/* Description */}
                        {artifact.description && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 className="text-sm font-semibold text-text-secondary text-uppercase" style={{ marginBottom: '0.5rem' }}>
                                    Description
                                </h3>
                                <p className="text-text-primary">{artifact.description}</p>
                            </div>
                        )}

                        {/* Details Grid */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h3 className="text-sm font-semibold text-text-secondary text-uppercase" style={{ marginBottom: '0.75rem' }}>
                                Details
                            </h3>
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                {artifact.medium && (
                                    <>
                                        <p className="text-text-secondary">Medium:</p>
                                        <p className="text-text-primary font-medium">{artifact.medium}</p>
                                    </>
                                )}
                                {artifact.dimensions && (
                                    <>
                                        <p className="text-text-secondary">Dimensions:</p>
                                        <p className="text-text-primary font-medium">{artifact.dimensions}</p>
                                    </>
                                )}
                                {artifact.period && (
                                    <>
                                        <p className="text-text-secondary">Period:</p>
                                        <p className="text-text-primary font-medium">{artifact.period}</p>
                                    </>
                                )}
                                {artifact.culture && (
                                    <>
                                        <p className="text-text-secondary">Culture:</p>
                                        <p className="text-text-primary font-medium">{artifact.culture}</p>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Certificate */}
                        {artifact.certificate && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 className="text-sm font-semibold text-text-secondary text-uppercase" style={{ marginBottom: '0.75rem' }}>
                                    Certificate
                                </h3>
                                <div className="grid grid-cols-3 gap-3 text-center">
                                    <div className="card" style={{ padding: '0.75rem' }}>
                                        <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Grade</p>
                                        <p className="text-lg font-bold text-accent-gold">
                                            {artifact.certificate.qualityGrade}
                                        </p>
                                    </div>
                                    <div className="card" style={{ padding: '0.75rem' }}>
                                        <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Auth</p>
                                        <p className="text-lg font-bold text-status-success">
                                            {artifact.certificate.authenticityScore}
                                        </p>
                                    </div>
                                    <div className="card" style={{ padding: '0.75rem' }}>
                                        <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Health</p>
                                        <p className="text-lg font-bold text-status-success">
                                            {artifact.certificate.healthScore}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Auction Info */}
                        {artifact.isAuctionActive && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 className="text-sm font-semibold text-text-secondary text-uppercase" style={{ marginBottom: '0.75rem' }}>
                                    Auction
                                </h3>
                                <div className="card" style={{ padding: '1rem' }}>
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <p className="text-text-secondary">Min Bid:</p>
                                        <p className="text-accent-gold font-bold text-mono">
                                            ${artifact.minBid?.toLocaleString() || 'N/A'}
                                        </p>
                                        {artifact.bids.length > 0 && (
                                            <>
                                                <p className="text-text-secondary">Current Bid:</p>
                                                <p className="text-accent-gold font-bold text-mono">
                                                    ${artifact.bids[0].amount.toLocaleString()}
                                                </p>
                                                <p className="text-text-secondary">Total Bids:</p>
                                                <p className="text-text-primary font-semibold">
                                                    {artifact.bids.length}
                                                </p>
                                            </>
                                        )}
                                        {artifact.auctionEnd && (
                                            <>
                                                <p className="text-text-secondary">Ends:</p>
                                                <p className="text-text-primary font-medium">
                                                    {formatDate(artifact.auctionEnd)}
                                                </p>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Provenance */}
                        {artifact.provenance && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 className="text-sm font-semibold text-text-secondary text-uppercase" style={{ marginBottom: '0.5rem' }}>
                                    Provenance
                                </h3>
                                <p className="text-text-primary text-sm">{artifact.provenance}</p>
                            </div>
                        )}

                        {/* Condition Report */}
                        {artifact.conditionReport && (
                            <div>
                                <h3 className="text-sm font-semibold text-text-secondary text-uppercase" style={{ marginBottom: '0.5rem' }}>
                                    Condition Report
                                </h3>
                                <p className="text-text-primary text-sm">{artifact.conditionReport}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3" style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--border-medium)' }}>
                    <button onClick={onClose} className="btn-secondary">
                        Close
                    </button>
                </div>
            </div>
        </div>
    )
}
