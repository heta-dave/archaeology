'use server'

import { calculateValuation } from '@/lib/valuation'
import { sendEmail } from '@/lib/email'

import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const reviewSchema = z.object({
    artifactId: z.string(),
    action: z.enum(['APPROVE', 'REJECT']),
    authenticityScore: z.coerce.number().min(0).max(100),
    healthScore: z.coerce.number().min(0).max(100),
    qualityGrade: z.enum(['A', 'B', 'C', 'D']),
    notes: z.string().optional(),
})

export async function submitReview(prevState: any, formData: FormData) {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== 'EXPERT') {
        return { message: "Unauthorized" };
    }

    const rawData = {
        artifactId: formData.get('artifactId'),
        action: formData.get('action'),
        authenticityScore: formData.get('authenticityScore'),
        healthScore: formData.get('healthScore'),
        qualityGrade: formData.get('qualityGrade'),
        notes: formData.get('notes'),
    }

    const validatedFields = reviewSchema.safeParse(rawData)

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Invalid input.',
        }
    }

    const { artifactId, action, authenticityScore, healthScore, qualityGrade, notes } = validatedFields.data

    try {
        if (action === 'APPROVE') {
            // Create Certificate and Update Artifact
            await prisma.$transaction([
                prisma.certificate.create({
                    data: {
                        authenticityScore,
                        healthScore,
                        qualityGrade,
                        notes,
                        verifierId: session.user.id,
                        artifactId,
                        expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 2)), // 2 years validity
                    }
                }),
                prisma.artifact.update({
                    where: { id: artifactId },
                    data: {
                        status: 'VERIFIED',
                        expertNotes: notes
                    }
                })
            ]);

            // Notify Owner
            const artifact = await prisma.artifact.findUnique({
                where: { id: artifactId },
                include: { owner: true }
            });

            if (artifact?.owner?.email) {
                await sendEmail(
                    artifact.owner.email,
                    "Artifact Certified",
                    `Your artifact "${artifact.title}" has been certified with a Quality Grade of ${qualityGrade}.`
                );
            }

            // Trigger Valuation Update
            await calculateValuation(artifactId, "CERTIFICATION_UPDATE");

        } else {
            // Reject Artifact
            await prisma.artifact.update({
                where: { id: artifactId },
                data: {
                    status: 'REJECTED',
                    expertNotes: notes
                }
            })
        }

    } catch (error) {
        console.error("Database Error:", error)
        return {
            message: 'Database Error: Failed to submit review.',
        }
    }

    revalidatePath('/dashboard/expert')
    redirect('/dashboard/expert')
}
