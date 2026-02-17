import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import BidForm from "./BidForm";

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AuctionDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    const { id } = await params;

    const artifact = await prisma.artifact.findUnique({
        where: { id },
        include: {
            images: true,
            certificate: true,
            bids: {
                include: {
                    bidder: {
                        select: { name: true, email: true }
                    }
                },
                orderBy: { bidTime: 'desc' }
            },
            owner: {
                select: { name: true }
            }
        }
    });

    if (!artifact) {
        notFound();
    }

    if (!artifact.isAuctionActive) {
        return (
            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
                <div className="card text-center" style={{ padding: '3rem 1rem' }}>
                    <h1 className="text-2xl font-bold" style={{ marginBottom: '0.5rem' }}>Auction Not Active</h1>
                    <p className="text-text-secondary">This auction is no longer active.</p>
                </div>
            </div>
        );
    }

    const currentBid = artifact.bids[0]?.amount || artifact.minBid || 0;
    const minBid = artifact.minBid || 0;

    const formatTimeRemaining = (endDate: Date) => {
        const now = new Date();
        const end = new Date(endDate);
        const diff = end.getTime() - now.getTime();

        if (diff <= 0) return 'Auction Ended';

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        return `${days}d ${hours}h ${minutes}m`;
    };

    const timeRemaining = artifact.auctionEnd ? formatTimeRemaining(artifact.auctionEnd) : 'N/A';

    return (
        <div className="container" style={{ paddingTop: '1.5rem', paddingBottom: '2rem' }}>
            {/* Compact Header */}
            <div style={{ marginBottom: '1.5rem' }}>
                <p className="text-xs text-text-secondary text-uppercase" style={{ marginBottom: '0.25rem' }}>
                    {artifact.creator || 'Unknown Artist'}
                    {artifact.year && ` • ${artifact.year}`}
                </p>
                <h1 className="heading-xl" style={{ marginBottom: '0.5rem' }}>{artifact.title}</h1>
                <p className="text-text-secondary">
                    {artifact.description}
                </p>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" style={{ marginBottom: '1.5rem' }}>
                {/* Left Column: Image */}
                <div className="lg:col-span-2">
                    <div className="aspect-ratio-3-2 bg-bg-tertiary rounded-sm overflow-hidden" style={{ maxHeight: '400px' }}>
                        {artifact.images.length > 0 ? (
                            <Image
                                src={artifact.images[0].url}
                                alt={artifact.title}
                                fill
                                className="image-contain"
                            />
                        ) : (
                            <div className="flex items-center justify-center h-full text-text-secondary">
                                No Image Available
                            </div>
                        )}
                    </div>

                    {/* Thumbnail Gallery */}
                    {artifact.images.length > 1 && (
                        <div className="grid grid-cols-6 gap-2" style={{ marginTop: '0.75rem' }}>
                            {artifact.images.slice(1, 7).map((img, idx) => (
                                <div key={idx} className="aspect-ratio-1-1 rounded-sm overflow-hidden bg-bg-tertiary">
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
                </div>

                {/* Right Column: Bid Info */}
                <div className="space-y-3">
                    {/* Current Bid Card */}
                    <div className="card" style={{ padding: '1rem' }}>
                        <div style={{ marginBottom: '1rem' }}>
                            <p className="price-label">Current Bid</p>
                            <p className="price-display" style={{ fontSize: '2rem' }}>
                                ${currentBid.toLocaleString()}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border-medium" style={{ marginBottom: '1rem' }}>
                            <div>
                                <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Time Left</p>
                                <p className="text-lg font-bold text-accent-gold text-mono">
                                    {timeRemaining}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Total Bids</p>
                                <p className="text-lg font-semibold text-text-primary">
                                    {artifact.bids.length}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border-medium">
                            <div>
                                <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Min Bid</p>
                                <p className="text-sm font-semibold text-text-primary text-mono">
                                    ${minBid.toLocaleString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Status</p>
                                <span className="badge badge-success" style={{ fontSize: '0.65rem', padding: '0.25rem 0.5rem' }}>
                                    Active
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Certificate Card */}
                    {artifact.certificate && (
                        <div className="card" style={{ padding: '1rem' }}>
                            <div className="flex justify-between items-center" style={{ marginBottom: '0.75rem' }}>
                                <p className="text-uppercase text-xs text-text-secondary">Certificate</p>
                                <a
                                    href={`/api/certificate/${artifact.id}`}
                                    download
                                    className="text-accent-gold hover:text-accent-gold-hover text-xs font-semibold"
                                    style={{ textDecoration: 'none' }}
                                >
                                    📄 Download PDF
                                </a>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div>
                                    <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Grade</p>
                                    <p className="text-lg font-bold text-accent-gold">
                                        {artifact.certificate.qualityGrade}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Auth</p>
                                    <p className="text-lg font-bold text-status-success">
                                        {artifact.certificate.authenticityScore}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Health</p>
                                    <p className="text-lg font-bold text-status-success">
                                        {artifact.certificate.healthScore}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Bid Form */}
                    {session?.user ? (
                        artifact.ownerId === session.user.id ? (
                            <div className="card text-center" style={{ padding: '1.5rem 1rem' }}>
                                <p className="text-text-secondary text-sm">
                                    You cannot bid on your own artifact
                                </p>
                            </div>
                        ) : (
                            <BidForm
                                artifactId={artifact.id}
                                minBid={minBid}
                                currentBid={currentBid}
                            />
                        )
                    ) : (
                        <div className="card text-center" style={{ padding: '1.5rem 1rem' }}>
                            <p className="text-text-secondary text-sm" style={{ marginBottom: '1rem' }}>
                                Please log in to place a bid
                            </p>
                            <a href="/login" className="btn-primary inline-block">
                                Log In
                            </a>
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom Section: Details and Bid History */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Artifact Details */}
                <div className="lg:col-span-2 card" style={{ padding: '1.25rem' }}>
                    <h2 className="text-xl font-semibold" style={{ marginBottom: '1rem' }}>Details</h2>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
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

                    {artifact.provenance && (
                        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-medium)' }}>
                            <p className="text-xs text-text-secondary text-uppercase" style={{ marginBottom: '0.5rem' }}>Provenance</p>
                            <p className="text-sm text-text-primary">{artifact.provenance}</p>
                        </div>
                    )}

                    {artifact.conditionReport && (
                        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-medium)' }}>
                            <p className="text-xs text-text-secondary text-uppercase" style={{ marginBottom: '0.5rem' }}>Condition</p>
                            <p className="text-sm text-text-primary">{artifact.conditionReport}</p>
                        </div>
                    )}
                </div>

                {/* Bid History */}
                <div className="card" style={{ padding: '1.25rem' }}>
                    <h3 className="text-xl font-semibold" style={{ marginBottom: '1rem' }}>Bid History</h3>
                    {artifact.bids.length === 0 ? (
                        <div className="text-center" style={{ padding: '2rem 0' }}>
                            <p className="text-text-secondary text-sm">No bids yet</p>
                            <p className="text-xs text-text-secondary" style={{ marginTop: '0.25rem' }}>Be the first!</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {artifact.bids.slice(0, 8).map((bid, idx) => (
                                <div
                                    key={bid.id}
                                    className={`p-2 rounded-sm ${idx === 0
                                        ? 'bg-accent-gold/10 border border-accent-gold/30'
                                        : 'bg-bg-tertiary'
                                        }`}
                                >
                                    <div className="flex justify-between items-center" style={{ marginBottom: '0.25rem' }}>
                                        <p className="font-semibold text-text-primary text-xs">
                                            {bid.bidder.name || bid.bidder.email.split('@')[0]}
                                        </p>
                                        {idx === 0 && (
                                            <span className="badge badge-gold" style={{ fontSize: '0.6rem', padding: '0.125rem 0.375rem' }}>Top</span>
                                        )}
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <p className="text-lg font-bold text-accent-gold text-mono">
                                            ${bid.amount.toLocaleString()}
                                        </p>
                                        <p className="text-xs text-text-secondary">
                                            {new Date(bid.bidTime).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
