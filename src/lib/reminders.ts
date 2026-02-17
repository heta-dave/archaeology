
import { prisma } from "@/lib/prisma";
import { sendEmail } from "./email";

export async function checkInsuranceExpirations() {
    console.log("Checking for expiring policies...");

    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(now.getDate() + 30);

    const expiringPolicies = await prisma.insurancePolicy.findMany({
        where: {
            status: 'ACTIVE',
            endDate: {
                lte: thirtyDaysFromNow,
                gt: now // Not already expired
            },
            OR: [
                { lastReminderSentAt: null },
                {
                    lastReminderSentAt: {
                        lte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) // Sent more than 7 days ago
                    }
                }
            ]
        },
        include: {
            artifact: true,
            insurer: true
        }
    });

    console.log(`Found ${expiringPolicies.length} policies expiring soon.`);

    for (const policy of expiringPolicies) {
        const subject = `Action Required: Insurance Expiring - ${policy.artifact.title}`;
        const body = `
            Dear ${policy.insurer.name},

            The insurance policy (Pol#: ${policy.policyNumber}) for artifact "${policy.artifact.title}" is expiring on ${policy.endDate.toLocaleDateString()}.

            Please login to the insurer dashboard to renew or update coverage.

            Regards,
            Preservation Asset System
        `;

        await sendEmail(policy.insurer.email, subject, body);

        await prisma.insurancePolicy.update({
            where: { id: policy.id },
            data: { lastReminderSentAt: new Date() }
        });
    }

    return expiringPolicies;
}
