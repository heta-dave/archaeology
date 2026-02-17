'use server'

import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const BidSchema = z.object({
    artifactId: z.string(),
    bidAmount: z.coerce.number().min(0, 'Bid amount must be positive'),
})

export async function placeBid(prevState: any, formData: FormData) {
    const session = await auth()

    if (!session?.user) {
        return { message: 'You must be logged in to place a bid', errors: {} }
    }

    const rawData = {
        artifactId: formData.get('artifactId'),
        bidAmount: formData.get('bidAmount'),
    }

    const validatedFields = BidSchema.safeParse(rawData)

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Invalid bid amount',
        }
    }

    const { artifactId, bidAmount } = validatedFields.data

    try {
        // Get artifact with current bids
        const artifact = await prisma.artifact.findUnique({
            where: { id: artifactId },
            include: {
                bids: {
                    orderBy: { amount: 'desc' },
                    take: 1
                }
            }
        })

        if (!artifact) {
            return { message: 'Artifact not found', errors: {} }
        }

        if (!artifact.isAuctionActive) {
            return { message: 'This auction is not active', errors: {} }
        }

        // Check if auction has ended
        if (artifact.auctionEnd && new Date() > new Date(artifact.auctionEnd)) {
            return { message: 'This auction has ended', errors: {} }
        }

        // Check if bid is higher than minimum bid
        if (artifact.minBid && bidAmount < artifact.minBid) {
            return {
                message: `Bid must be at least $${artifact.minBid}`,
                errors: {}
            }
        }

        // Check if bid is higher than current highest bid
        const currentHighestBid = artifact.bids[0]?.amount || 0
        if (bidAmount <= currentHighestBid) {
            return {
                message: `Bid must be higher than current bid of $${currentHighestBid}`,
                errors: {}
            }
        }

        // Place the bid
        await prisma.bid.create({
            data: {
                amount: bidAmount,
                bidderId: session.user.id,
                artifactId: artifactId,
            }
        })

        // Update artifact's current bid
        await prisma.artifact.update({
            where: { id: artifactId },
            data: {
                currentBid: bidAmount
            }
        })

        revalidatePath('/auction')
        revalidatePath(`/auction/${artifactId}`)
        return { message: 'success', errors: {} }
    } catch (error) {
        console.error('Error placing bid:', error)
        return { message: 'Failed to place bid', errors: {} }
    }
}
