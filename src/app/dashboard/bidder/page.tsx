import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import Image from "next/image";

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function BidderDashboard() {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    // Fetch all artifacts where user has placed bids
    const artifactsWithBids = await prisma.artifact.findMany({
        where: {
            bids: {
                some: {
                    bidderId: session.user.id
                }
            }
        },
        include: {
            images: true,
            bids: {
                orderBy: { amount: 'desc' },
                include: {
                    bidder: {
                        select: { id: true, name: true }
                    }
                }
            }
        },
        orderBy: { auctionEnd: 'asc' }
    });

    // Get user's bids
    const userBids = await prisma.bid.findMany({
        where: {
            bidderId: session.user.id
        },
        include: {
            artifact: {
                include: {
                    images: true,
                    bids: {
                        orderBy: { amount: 'desc' },
                        take: 1
                    }
                }
            }
        },
        orderBy: { bidTime: 'desc' }
    });

    // Categorize auctions
    const now = new Date();
    const wonAuctions = artifactsWithBids.filter(a => {
        const isEnded = a.auctionEnd && new Date(a.auctionEnd) < now;
        const highestBid = a.bids[0];
        return isEnded && highestBid?.bidderId === session.user.id;
    });

    const activeAuctions = artifactsWithBids.filter(a => {
        return a.isAuctionActive && a.auctionEnd && new Date(a.auctionEnd) > now;
    });

    const lostAuctions = artifactsWithBids.filter(a => {
        const isEnded = a.auctionEnd && new Date(a.auctionEnd) < now;
        const highestBid = a.bids[0];
        return isEnded && highestBid?.bidderId !== session.user.id;
    });

    const formatTimeRemaining = (endDate: Date) => {
        const diff = endDate.getTime() - now.getTime();
        if (diff <= 0) return 'Ended';
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        if (days > 0) return `${days}d ${hours}h`;
        return `${hours}h`;
    };

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
            {/* Header */}
            <div className="section-header" style={{ marginBottom: '2rem' }}>
                <div>
                    <h1 className="heading-xl" style={{ marginBottom: '0.5rem' }}>Bidder Dashboard</h1>
                    <p className="text-text-secondary text-sm">Track your bids and auctions</p>
                </div>
                <Link href="/auction" className="btn-primary">
                    Browse Live Auctions
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" style={{ marginBottom: '2rem' }}>
                <div className="stat-card">
                    <p className="stat-card-label">Won Auctions</p>
                    <p className="stat-card-value text-status-success">{wonAuctions.length}</p>
                </div>
                <div className="stat-card">
                    <p className="stat-card-label">Active Bids</p>
                    <p className="stat-card-value text-accent-gold">{activeAuctions.length}</p>
                </div>
                <div className="stat-card">
                    <p className="stat-card-label">Total Bids</p>
                    <p className="stat-card-value">{userBids.length}</p>
                </div>
                <div className="stat-card">
                    <p className="stat-card-label">Ended</p>
                    <p className="stat-card-value text-text-secondary">{wonAuctions.length + lostAuctions.length}</p>
                </div>
            </div>

            {/* Won Auctions Section */}
            {wonAuctions.length > 0 && (
                <section style={{ marginBottom: '2rem' }}>
                    <h2 className="section-title" style={{ marginBottom: '1rem' }}>
                        🎉 Congratulations! You Won {wonAuctions.length} {wonAuctions.length === 1 ? 'Auction' : 'Auctions'}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {wonAuctions.map((artifact) => {
                            const winningBid = artifact.bids[0];
                            return (
                                <Link
                                    key={artifact.id}
                                    href={`/auction/${artifact.id}`}
                                    className="card card-hover"
                                    style={{ padding: '0', overflow: 'hidden', border: '2px solid var(--accent-gold)' }}
                                >
                                    {/* Image */}
                                    <div className="aspect-ratio-3-2 bg-bg-tertiary relative" style={{ maxHeight: '200px' }}>
                                        {artifact.images.length > 0 ? (
                                            <Image
                                                src={artifact.images[0].url}
                                                alt={artifact.title}
                                                fill
                                                className="image-cover"
                                            />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-text-secondary">
                                                No Image
                                            </div>
                                        )}

                                        {/* Winner Badge */}
                                        <div className="absolute top-2 left-2">
                                            <span className="badge badge-gold" style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}>
                                                🏆 Winner!
                                            </span>
                                        </div>
                                    </div>

                                    {/* Details */}
                                    <div style={{ padding: '1rem' }}>
                                        <h3 className="text-lg font-semibold text-text-primary line-clamp-1" style={{ marginBottom: '0.5rem' }}>
                                            {artifact.title}
                                        </h3>
                                        <p className="text-xs text-text-secondary text-uppercase" style={{ marginBottom: '0.75rem' }}>
                                            {artifact.creator}
                                        </p>

                                        <div className="pt-3 border-t border-border-medium">
                                            <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Winning Bid</p>
                                            <p className="text-xl font-bold text-accent-gold text-mono">
                                                ${winningBid?.amount.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Active Auctions */}
            <section style={{ marginBottom: '2rem' }}>
                <h2 className="section-title" style={{ marginBottom: '1rem' }}>Active Auctions</h2>

                {activeAuctions.length === 0 ? (
                    <div className="card text-center" style={{ padding: '3rem 1rem' }}>
                        <p className="text-text-secondary" style={{ marginBottom: '1rem' }}>
                            No active bids
                        </p>
                        <Link href="/auction" className="btn-primary inline-block">
                            Browse Auctions
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {activeAuctions.map((artifact) => {
                            const currentBid = artifact.bids[0];
                            const userBid = artifact.bids.find(b => b.bidderId === session.user.id);
                            const isWinning = currentBid?.bidderId === session.user.id;
                            const timeRemaining = artifact.auctionEnd ? formatTimeRemaining(artifact.auctionEnd) : 'N/A';

                            return (
                                <Link
                                    key={artifact.id}
                                    href={`/auction/${artifact.id}`}
                                    className="card card-hover"
                                    style={{ padding: '0', overflow: 'hidden' }}
                                >
                                    {/* Image */}
                                    <div className="aspect-ratio-3-2 bg-bg-tertiary relative" style={{ maxHeight: '200px' }}>
                                        {artifact.images.length > 0 ? (
                                            <Image
                                                src={artifact.images[0].url}
                                                alt={artifact.title}
                                                fill
                                                className="image-cover hover:scale-105 duration-300"
                                            />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-text-secondary">
                                                No Image
                                            </div>
                                        )}

                                        {/* Status Badge */}
                                        <div className="absolute top-2 left-2">
                                            {isWinning ? (
                                                <span className="badge badge-success">Winning</span>
                                            ) : (
                                                <span className="badge badge-error">Outbid</span>
                                            )}
                                        </div>

                                        {/* Time Badge */}
                                        <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded-sm">
                                            <p className="text-accent-gold text-xs font-bold text-mono">
                                                {timeRemaining}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Details */}
                                    <div style={{ padding: '1rem' }}>
                                        <h3 className="text-lg font-semibold text-text-primary line-clamp-1" style={{ marginBottom: '0.5rem' }}>
                                            {artifact.title}
                                        </h3>
                                        <p className="text-xs text-text-secondary text-uppercase" style={{ marginBottom: '0.75rem' }}>
                                            {artifact.creator}
                                        </p>

                                        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border-medium">
                                            <div>
                                                <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Your Bid</p>
                                                <p className="text-sm font-bold text-text-primary text-mono">
                                                    ${userBid?.amount.toLocaleString()}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Current</p>
                                                <p className="text-sm font-bold text-accent-gold text-mono">
                                                    ${currentBid?.amount.toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Bid History */}
            <section>
                <h2 className="section-title" style={{ marginBottom: '1rem' }}>Bid History</h2>

                {userBids.length === 0 ? (
                    <div className="card text-center" style={{ padding: '3rem 1rem' }}>
                        <p className="text-text-secondary">No bids placed yet</p>
                    </div>
                ) : (
                    <div className="card">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Artifact</th>
                                    <th>Your Bid</th>
                                    <th>Current Bid</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {userBids.slice(0, 20).map((bid) => {
                                    const artifact = bid.artifact;
                                    const currentBid = artifact.bids[0];
                                    const isEnded = artifact.auctionEnd && new Date(artifact.auctionEnd) < now;
                                    const isWinner = isEnded && currentBid?.bidderId === session.user.id;
                                    const isWinning = !isEnded && currentBid?.bidderId === session.user.id;

                                    return (
                                        <tr key={bid.id}>
                                            <td>
                                                <div className="font-semibold text-text-primary">{artifact.title}</div>
                                                <div className="text-xs text-text-secondary">{artifact.creator}</div>
                                            </td>
                                            <td className="text-text-primary font-semibold text-mono">
                                                ${bid.amount.toLocaleString()}
                                            </td>
                                            <td className="text-accent-gold font-bold text-mono">
                                                ${currentBid?.amount.toLocaleString()}
                                            </td>
                                            <td>
                                                {isWinner ? (
                                                    <span className="badge badge-gold">Won</span>
                                                ) : isWinning ? (
                                                    <span className="badge badge-success">Winning</span>
                                                ) : isEnded ? (
                                                    <span className="badge badge-error">Lost</span>
                                                ) : (
                                                    <span className="badge badge-warning">Outbid</span>
                                                )}
                                            </td>
                                            <td className="text-text-secondary text-sm">
                                                {new Date(bid.bidTime).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}
