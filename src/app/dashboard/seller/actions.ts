'use server'

import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const AuctionSchema = z.object({
    artifactId: z.string(),
    startingPrice: z.coerce.number().min(0, 'Starting price must be positive'),
    durationDays: z.coerce.number().min(1).max(30, 'Duration must be between 1 and 30 days'),
})

export async function startAuction(prevState: any, formData: FormData) {
    const session = await auth()

    if (!session?.user || session.user.role !== 'SELLER') {
        return { message: 'Unauthorized', errors: {} }
    }

    const rawData = {
        artifactId: formData.get('artifactId'),
        startingPrice: formData.get('startingPrice'),
        durationDays: formData.get('durationDays'),
    }

    const validatedFields = AuctionSchema.safeParse(rawData)

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Invalid auction parameters',
        }
    }

    const { artifactId, startingPrice, durationDays } = validatedFields.data

    try {
        // Verify artifact exists and belongs to user
        const artifact = await prisma.artifact.findUnique({
            where: { id: artifactId },
            include: { certificate: true }
        })

        if (!artifact) {
            return { message: 'Artifact not found', errors: {} }
        }

        if (artifact.ownerId !== session.user.id) {
            return { message: 'You do not own this artifact', errors: {} }
        }

        if (artifact.status !== 'VERIFIED') {
            return { message: 'Only verified artifacts can be auctioned', errors: {} }
        }

        if (artifact.isAuctionActive) {
            return { message: 'Auction is already active for this artifact', errors: {} }
        }

        // Calculate auction end date
        const auctionStart = new Date()
        const auctionEnd = new Date()
        auctionEnd.setDate(auctionEnd.getDate() + durationDays)

        // Start auction
        await prisma.artifact.update({
            where: { id: artifactId },
            data: {
                isAuctionActive: true,
                auctionStart,
                auctionEnd,
                minBid: startingPrice,
                status: 'LISTED',
            }
        })

        revalidatePath('/dashboard/seller')
        return { message: 'success', errors: {} }
    } catch (error) {
        console.error('Error starting auction:', error)
        return { message: 'Failed to start auction', errors: {} }
    }
}

export async function endAuction(artifactId: string) {
    const session = await auth()

    if (!session?.user || session.user.role !== 'SELLER') {
        return { success: false, message: 'Unauthorized' }
    }

    try {
        // Verify artifact exists and belongs to user
        const artifact = await prisma.artifact.findUnique({
            where: { id: artifactId },
        })

        if (!artifact) {
            return { success: false, message: 'Artifact not found' }
        }

        if (artifact.ownerId !== session.user.id) {
            return { success: false, message: 'You do not own this artifact' }
        }

        if (!artifact.isAuctionActive) {
            return { success: false, message: 'No active auction for this artifact' }
        }

        // End auction
        await prisma.artifact.update({
            where: { id: artifactId },
            data: {
                isAuctionActive: false,
                status: 'VERIFIED', // Return to verified status
            }
        })

        revalidatePath('/dashboard/seller')
        return { success: true, message: 'Auction ended successfully' }
    } catch (error) {
        console.error('Error ending auction:', error)
        return { success: false, message: 'Failed to end auction' }
    }
}
