import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AuctionsPage() {
    // Fetch all active auctions
    const activeAuctions = await prisma.artifact.findMany({
        where: {
            isAuctionActive: true,
            status: 'LISTED'
        },
        include: {
            images: true,
            certificate: true,
            bids: {
                orderBy: { amount: 'desc' },
                take: 1
            },
            owner: {
                select: { name: true }
            }
        },
        orderBy: { auctionEnd: 'asc' }
    });

    const formatTimeRemaining = (endDate: Date) => {
        const now = new Date();
        const end = new Date(endDate);
        const diff = end.getTime() - now.getTime();

        if (diff <= 0) return 'Ended';

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        if (days > 0) return `${days}d ${hours}h`;
        if (hours > 0) return `${hours}h ${minutes}m`;
        return `${minutes}m`;
    };

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
            {/* Compact Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 className="heading-xl" style={{ marginBottom: '0.5rem' }}>Live Auctions</h1>
                <p className="text-text-secondary text-sm">
                    {activeAuctions.length} active {activeAuctions.length === 1 ? 'auction' : 'auctions'}
                </p>
            </div>

            {activeAuctions.length === 0 ? (
                <div className="card text-center" style={{ padding: '3rem 1rem' }}>
                    <p className="text-text-secondary text-lg">No active auctions at the moment</p>
                    <p className="text-text-secondary text-sm" style={{ marginTop: '0.5rem' }}>Check back soon for new listings</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {activeAuctions.map((artifact) => {
                        const currentBid = artifact.bids[0]?.amount || artifact.minBid || 0;
                        const timeRemaining = artifact.auctionEnd ? formatTimeRemaining(artifact.auctionEnd) : 'N/A';

                        return (
                            <Link
                                key={artifact.id}
                                href={`/auction/${artifact.id}`}
                                className="card card-hover"
                                style={{ padding: '0', overflow: 'hidden' }}
                            >
                                {/* Image */}
                                <div className="aspect-ratio-3-2 bg-bg-tertiary relative" style={{ maxHeight: '220px' }}>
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

                                    {/* Time Badge */}
                                    <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded-sm">
                                        <p className="text-accent-gold text-xs font-bold text-mono">
                                            {timeRemaining}
                                        </p>
                                    </div>
                                </div>

                                {/* Details */}
                                <div style={{ padding: '1rem' }}>
                                    <div style={{ marginBottom: '0.75rem' }}>
                                        <p className="text-xs text-text-secondary text-uppercase" style={{ marginBottom: '0.25rem' }}>
                                            {artifact.creator || 'Unknown Artist'}
                                            {artifact.year && ` • ${artifact.year}`}
                                        </p>
                                        <h3 className="text-lg font-semibold text-text-primary line-clamp-1">
                                            {artifact.title}
                                        </h3>
                                    </div>

                                    {artifact.certificate && (
                                        <div className="flex gap-3 text-xs" style={{ marginBottom: '0.75rem' }}>
                                            <span className="badge badge-success" style={{ padding: '0.25rem 0.5rem', fontSize: '0.65rem' }}>
                                                {artifact.certificate.qualityGrade}
                                            </span>
                                            <span className="text-text-secondary">
                                                Auth: {artifact.certificate.authenticityScore}/100
                                            </span>
                                        </div>
                                    )}

                                    <div className="pt-3 border-t border-border-medium flex justify-between items-end">
                                        <div>
                                            <p className="text-xs text-text-secondary" style={{ marginBottom: '0.25rem' }}>Current Bid</p>
                                            <p className="text-xl font-bold text-accent-gold text-mono">
                                                ${currentBid.toLocaleString()}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-text-secondary">
                                                {artifact.bids.length} {artifact.bids.length === 1 ? 'bid' : 'bids'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
