
import { prisma } from "@/lib/prisma";

export async function calculateValuation(artifactId: string, reason: string) {
    const artifact = await prisma.artifact.findUnique({
        where: { id: artifactId },
        include: {
            certificate: true,
            policies: {
                where: { status: 'ACTIVE' },
                orderBy: { endDate: 'desc' },
                take: 1
            }
        }
    });

    if (!artifact) return null;

    // Base Value: Last Sale Price or Initial Estimate (Default to 1000 if nothing else)
    const baseValue = artifact.lastSalePrice || 1000;

    // 1. Authenticity Factor
    let authenticityFactor = 1.0;
    if (artifact.certificate) {
        authenticityFactor = artifact.certificate.authenticityScore / 100;
        // Bonus for high scores
        if (artifact.certificate.authenticityScore > 90) authenticityFactor += 0.1;
    }

    // 2. Health Factor
    let healthFactor = 1.0;
    if (artifact.certificate) {
        healthFactor = artifact.certificate.healthScore / 100;
    }

    // 3. Risk Factor (from Insurance)
    let riskFactor = 1.0;
    const policy = artifact.policies[0];
    if (policy) {
        switch (policy.riskCategory) {
            case 'Low': riskFactor = 1.1; break; // Low risk adds premium
            case 'Medium': riskFactor = 1.0; break;
            case 'High': riskFactor = 0.8; break; // High risk reduces value
        }
    }

    // Calculate Final Value
    let estimatedValue = baseValue * authenticityFactor * healthFactor * riskFactor;

    // Round to nearest 100
    estimatedValue = Math.round(estimatedValue / 100) * 100;

    // Update Artifact and Create History Record
    await prisma.$transaction([
        prisma.artifact.update({
            where: { id: artifactId },
            data: { currentValuation: estimatedValue }
        }),
        prisma.valuation.create({
            data: {
                amount: estimatedValue,
                reason,
                artifactId
            }
        })
    ]);

    return estimatedValue;
}
