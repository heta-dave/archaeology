'use server'

import { calculateValuation } from '@/lib/valuation'
import { sendEmail } from '@/lib/email'

import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const policySchema = z.object({
    artifactId: z.string(),
    policyNumber: z.string().min(1, "Policy Number is required"),
    startDate: z.string().transform((str) => new Date(str)),
    endDate: z.string().transform((str) => new Date(str)),
    riskCategory: z.enum(['Low', 'Medium', 'High']),
    coverageAmount: z.coerce.number().positive(),
    premium: z.coerce.number().positive(),
})

export async function issuePolicy(prevState: { message?: string; errors?: Record<string, string[]>; success?: boolean } | null, formData: FormData) {
    const session = await auth();

    // TODO: Add proper role check for INSURER once role is available or use generic check for now
    if (!session?.user?.id) {
        return { message: "Unauthorized" };
    }

    const rawData = {
        artifactId: formData.get('artifactId'),
        policyNumber: formData.get('policyNumber'),
        startDate: formData.get('startDate'),
        endDate: formData.get('endDate'),
        riskCategory: formData.get('riskCategory'),
        coverageAmount: formData.get('coverageAmount'),
        premium: formData.get('premium'),
    }

    const validatedFields = policySchema.safeParse(rawData)

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Invalid input.',
        }
    }

    const { artifactId, policyNumber, startDate, endDate, riskCategory, coverageAmount, premium } = validatedFields.data

    try {
        // [RENEWAL LOGIC]
        // If there are existing ACTIVE policies, we should expire them or just let the new one take precedence.
        // For cleaner history, let's mark old active policies as EXPIRED if the new one starts.
        // In a real system, you might want to check if the new start date is after the old end date.
        // Here, we'll just set any existing ACTIVE policy for this artifact to EXPIRED to avoid double coverage.
        await prisma.insurancePolicy.updateMany({
            where: {
                artifactId,
                status: 'ACTIVE'
            },
            data: {
                status: 'EXPIRED' // Or 'RENEWED' if we want to be specific
            }
        });

        await prisma.insurancePolicy.create({
            data: {
                policyNumber,
                startDate,
                endDate,
                riskCategory,
                coverageAmount,
                premium,
                status: 'ACTIVE',
                insurerId: session.user.id,
                artifactId
            },
        })

        // Notify Owner
        const artifact = await prisma.artifact.findUnique({
            where: { id: artifactId },
            include: {
                policies: {
                    where: { status: 'ACTIVE' }
                },
                owner: { select: { email: true, name: true } },
                certificate: true
            }
        });

        if (!artifact) {
            return { success: false, message: "Artifact not found" };
        }

        if (!artifact.certificate) {
            return { success: false, message: "Artifact must be certified by an expert before it can be insured." };
        }
        if (artifact?.owner?.email) {
            await sendEmail(
                artifact.owner.email,
                "Insurance Policy Issued",
                `An insurance policy (Policy #${policyNumber}) has been issued/renewed for your artifact "${artifact.title}".`
            );
        }

        // Trigger Valuation Update
        await calculateValuation(artifactId, "INSURANCE_UPDATE");

    } catch (error) {
        console.error("Database Error:", error)
        // Check for unique constraint violation on policyNumber
        return {
            message: 'Database Error: Failed to issue policy. Policy number might be duplicate.',
        }
    }

    revalidatePath('/dashboard/insurer')
    redirect('/dashboard/insurer')
}
