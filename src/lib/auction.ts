
import { prisma } from "@/lib/prisma";
import { sendEmail } from "./email";
import { revalidatePath } from "next/cache";

export async function startAuction(artifactId: string, minBid: number, durationDays: number, sellerId: string) {
    const artifact = await prisma.artifact.findUnique({
        where: { id: artifactId },
        include: {
            certificate: true,
            policies: { where: { status: 'ACTIVE' } }
        }
    });

    if (!artifact) throw new Error("Artifact not found");

    // Constraints
    if (!artifact.certificate) throw new Error("Artifact must be certified to be auctioned.");
    if (artifact.policies.length === 0) throw new Error("Artifact must be insured to be auctioned.");

    // TODO: Add ownership check
    if (artifact.ownerId !== sellerId) throw new Error("Unauthorized");

    const now = new Date();
    const endDate = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);

    return await prisma.artifact.update({
        where: { id: artifactId },
        data: {
            auctionStart: now,
            auctionEnd: endDate,
            minBid: minBid,
            isAuctionActive: true
        }
    });
}

export async function placeBid(artifactId: string, userId: string, amount: number) {
    const artifact = await prisma.artifact.findUnique({
        where: { id: artifactId },
        include: {
            bids: {
                orderBy: { amount: 'desc' },
                take: 1
            }
        }
    });

    if (!artifact) throw new Error("Artifact not found");
    if (!artifact.isAuctionActive) throw new Error("Auction is not active");
    if (new Date() > (artifact.auctionEnd as Date)) throw new Error("Auction has ended");

    const currentHighest = artifact.bids[0]?.amount || artifact.minBid || 0;
    if (amount <= currentHighest) {
        throw new Error(`Bid must be higher than ${currentHighest}`);
    }

    // Anti-sniping: If bid is within last 5 minutes, extend by 5 minutes
    const now = new Date();
    const fiveMinutes = 5 * 60 * 1000;
    let newEndDate = artifact.auctionEnd;
    const timeRemaining = (new Date(artifact.auctionEnd as Date).getTime()) - now.getTime();

    if (timeRemaining < fiveMinutes) {
        newEndDate = new Date(now.getTime() + fiveMinutes);
        await prisma.artifact.update({
            where: { id: artifactId },
            data: { auctionEnd: newEndDate }
        });
        console.log(`[Anti-Sniping] Auction extended for artifact ${artifactId}`);
    }

    const bid = await prisma.bid.create({
        data: {
            amount,
            bidderId: userId,
            artifactId
        }
    });

    // Notify Bidder
    const bidder = await prisma.user.findUnique({ where: { id: userId } });
    if (bidder?.email) {
        await sendEmail(
            bidder.email,
            "Bid Placed",
            `You have successfully placed a bid of $${amount} on "${artifact.title}".`
        );
    }

    revalidatePath(`/auction/${artifactId}`);
    return bid;
}

export async function finalizeAuction(artifactId: string) {
    const artifact = await prisma.artifact.findUnique({
        where: { id: artifactId },
        include: {
            bids: {
                orderBy: { amount: 'desc' },
                take: 1
            },
            owner: true
        }
    });

    if (!artifact) return;
    if (!artifact.isAuctionActive) return; // Already finalized or not active

    // Check if truly ended
    if (new Date() < (artifact.auctionEnd as Date)) return;

    const winnerBid = artifact.bids[0];

    if (winnerBid) {
        // 1. Transfer Ownership
        await prisma.artifact.update({
            where: { id: artifactId },
            data: {
                ownerId: winnerBid.bidderId,
                isAuctionActive: false,
                lastSalePrice: winnerBid.amount
            }
        });

        // 2. Expire Seller's Insurance
        await prisma.insurancePolicy.updateMany({
            where: { artifactId: artifactId, status: 'ACTIVE' },
            data: { status: 'EXPIRED', endDate: new Date() } // Expire immediately
        });

        // 3. Update Valuation (Market Value)
        await prisma.valuation.create({
            data: {
                amount: winnerBid.amount,
                reason: 'SALE',
                artifactId: artifactId
            }
        });
        await prisma.artifact.update({
            where: { id: artifactId },
            data: { currentValuation: winnerBid.amount }
        });

        // Create Provenance Record
        await prisma.provenance.create({
            data: {
                type: 'AUCTION',
                price: winnerBid.amount,
                fromId: artifact.ownerId,
                toId: winnerBid.bidderId,
                artifactId: artifactId
            }
        });

        // Notify Winner
        const winner = await prisma.user.findUnique({ where: { id: winnerBid.bidderId } });
        if (winner) {
            await sendEmail(winner.email, "You Won!", `You won the auction for ${artifact.title} with a bid of $${winnerBid.amount}.`);
        }

        // Notify Seller
        await sendEmail(artifact.owner.email, "Auction Sold", `Your artifact ${artifact.title} was sold for $${winnerBid.amount}.`);

    } else {
        // No bids, just close
        await prisma.artifact.update({
            where: { id: artifactId },
            data: { isAuctionActive: false }
        });
    }

    return true;
}
