'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import ArtifactCard from './ArtifactCard'
import StartAuctionDialog from './StartAuctionDialog'
import ArtifactDetailsModal from './ArtifactDetailsModal'

interface SellerDashboardClientProps {
    myArtifacts: any[]
}

export default function SellerDashboardClient({ myArtifacts }: SellerDashboardClientProps) {
    const [auctionDialog, setAuctionDialog] = useState<{ artifactId: string; artifactTitle: string } | null>(null)
    const [selectedArtifact, setSelectedArtifact] = useState<any | null>(null)
    const auctionDialogRef = useRef<HTMLDivElement>(null)

    // Group artifacts by status
    const draftArtifacts = myArtifacts.filter(a => a.status === 'DRAFT')
    const pendingArtifacts = myArtifacts.filter(a => a.status === 'PENDING_VERIFICATION')
    const verifiedArtifacts = myArtifacts.filter(a => a.status === 'VERIFIED' && !a.isAuctionActive)
    const listedArtifacts = myArtifacts.filter(a => a.status === 'LISTED' || a.isAuctionActive)
    const soldArtifacts = myArtifacts.filter(a => a.status === 'SOLD')

    const handleStartAuction = (artifactId: string, artifactTitle: string) => {
        setAuctionDialog({ artifactId, artifactTitle })
    }

    const handleArtifactClick = (artifact: any) => {
        setSelectedArtifact(artifact)
    }

    // Scroll to auction dialog when it opens
    useEffect(() => {
        if (auctionDialog && auctionDialogRef.current) {
            setTimeout(() => {
                auctionDialogRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                })
            }, 100)
        }
    }, [auctionDialog])

    return (
        <>
            <div className="container py-8">
                {/* Header */}
                <div className="section-header">
                    <div>
                        <h1 className="heading-xl">Seller Dashboard</h1>
                        <p className="section-subtitle">Manage your artifact collection</p>
                    </div>
                    <Link href="/dashboard/seller/upload" className="btn-primary">
                        Upload Artifact
                    </Link>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5 mb-8">
                    <div className="stat-card">
                        <p className="stat-card-label">Total Artifacts</p>
                        <p className="stat-card-value">{myArtifacts.length}</p>
                    </div>
                    <div className="stat-card">
                        <p className="stat-card-label">Pending Review</p>
                        <p className="stat-card-value text-status-warning">{pendingArtifacts.length}</p>
                    </div>
                    <div className="stat-card">
                        <p className="stat-card-label">Verified</p>
                        <p className="stat-card-value text-status-success">{verifiedArtifacts.length}</p>
                    </div>
                    <div className="stat-card">
                        <p className="stat-card-label">Active Auctions</p>
                        <p className="stat-card-value text-accent-gold">{listedArtifacts.length}</p>
                    </div>
                    <div className="stat-card">
                        <p className="stat-card-label">Sold</p>
                        <p className="stat-card-value text-text-secondary">{soldArtifacts.length}</p>
                    </div>
                </div>

                {/* My Collection */}
                <section>
                    <h2 className="section-title mb-6">My Collection</h2>
                    <div>
                        {myArtifacts.length === 0 ? (
                            <div className="card p-8 text-center">
                                <p className="text-text-secondary mb-4">No artifacts uploaded yet.</p>
                                <Link href="/dashboard/seller/upload" className="btn-primary">
                                    Upload Your First Artifact
                                </Link>
                            </div>
                        ) : (
                            <div>
                                {myArtifacts.map((artifact) => (
                                    <ArtifactCard
                                        key={artifact.id}
                                        artifact={artifact}
                                        onStartAuction={handleStartAuction}
                                        onArtifactClick={handleArtifactClick}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* Auction Dialog Section - with ref for scrolling */}
                {auctionDialog && (
                    <div ref={auctionDialogRef} style={{ marginTop: '2rem' }}>
                        <StartAuctionDialog
                            artifactId={auctionDialog.artifactId}
                            artifactTitle={auctionDialog.artifactTitle}
                            onClose={() => setAuctionDialog(null)}
                        />
                    </div>
                )}
            </div>

            {/* Artifact Details Modal */}
            {selectedArtifact && (
                <ArtifactDetailsModal
                    artifact={selectedArtifact}
                    onClose={() => setSelectedArtifact(null)}
                />
            )}
        </>
    )
}
