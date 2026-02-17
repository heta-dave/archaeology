
import { prisma } from "@/lib/prisma";

export interface TimelineEvent {
    id: string;
    date: Date;
    type: 'UPLOAD' | 'CERTIFICATION' | 'INSURANCE' | 'BID' | 'VALUATION' | 'PROVENANCE' | 'RENEWAL';
    title: string;
    description: string;
    metadata?: Record<string, unknown>;
}

export async function getArtifactHistory(artifactId: string): Promise<TimelineEvent[]> {
    const artifact = await prisma.artifact.findUnique({
        where: { id: artifactId },
        include: {
            certificate: true,
            policies: true,
            bids: { include: { bidder: { select: { name: true } } } },
            valuations: true,
            provenanceHistory: { include: { from: { select: { name: true } }, to: { select: { name: true } } } },
            owner: { select: { name: true } }
        }
    });

    if (!artifact) return [];

    const events: TimelineEvent[] = [];

    // 1. Upload Event
    events.push({
        id: `upload-${artifact.id}`,
        date: artifact.createdAt,
        type: 'UPLOAD',
        title: 'Artifact Uploaded',
        description: `Uploaded by ${artifact.owner.name || 'Unknown User'}`,
    });

    // 2. Certification Event
    if (artifact.certificate) {
        events.push({
            id: `cert-${artifact.certificate.id}`,
            date: artifact.certificate.issuedAt,
            type: 'CERTIFICATION',
            title: 'Certificate Issued',
            description: `Grade: ${artifact.certificate.qualityGrade} | Authenticity: ${artifact.certificate.authenticityScore}%`,
        });
    }

    // 3. Insurance Policies
    artifact.policies.forEach((policy: typeof artifact.policies[number]) => {
        events.push({
            id: `policy-${policy.id}`,
            date: policy.startDate,
            type: policy.status === 'ACTIVE' ? 'INSURANCE' : 'RENEWAL',
            title: `Insurance Policy ${policy.status === 'ACTIVE' ? 'Issued' : 'Record'}`,
            description: `Coverage: $${policy.coverageAmount.toLocaleString()} (${policy.riskCategory} Risk)`,
        });
    });

    // 4. Bids
    artifact.bids.forEach((bid: typeof artifact.bids[number]) => {
        events.push({
            id: `bid-${bid.id}`,
            date: bid.bidTime, // Assuming bidTime exists as per schema update
            type: 'BID',
            title: 'Bid Placed',
            description: `Amount: $${bid.amount.toLocaleString()} by ${bid.bidder.name || 'Anonymous'}`,
        });
    });

    // 5. Valuations
    artifact.valuations.forEach((val: typeof artifact.valuations[number]) => {
        events.push({
            id: `val-${val.id}`,
            date: val.date,
            type: 'VALUATION',
            title: 'Valuation Update',
            description: `New Value: $${val.amount.toLocaleString()} (${val.reason})`,
        });
    });

    // 6. Provenance (Ownership Transfer)
    artifact.provenanceHistory.forEach((prov: typeof artifact.provenanceHistory[number]) => {
        events.push({
            id: `prov-${prov.id}`,
            date: prov.date,
            type: 'PROVENANCE',
            title: 'Ownership Transferred',
            description: `From ${prov.from?.name || 'Original Owner'} to ${prov.to.name} for $${prov.price?.toLocaleString() || '0'}`,
        });
    });

    // Sort by date descending
    return events.sort((a, b) => b.date.getTime() - a.date.getTime());
}
