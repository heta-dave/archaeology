import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import ValuationCard from '@/components/ValuationCard';
import ReviewForm from './ReviewForm';

export default async function ExpertReviewPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await auth();

    if (!session?.user || session.user.role !== 'EXPERT') {
        redirect('/login');
    }

    const artifact = await prisma.artifact.findUnique({
        where: { id },
        include: {
            images: true,
            documents: true,
            owner: { select: { name: true, email: true } },
            certificate: true,
            valuations: {
                orderBy: { date: 'desc' }
            }
        },
    });

    if (!artifact) {
        return <div className="container">Artifact not found.</div>;
    }

    const isReviewed = artifact.status === 'VERIFIED' || artifact.status === 'REJECTED';

    return (
        <div className="container py-8">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-x-4">
                    <Link href="/dashboard/expert" className="text-accent-gold hover:text-accent-gold-hover">
                        ← Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold">
                        Review: {artifact.title}
                    </h1>
                    <span className={`status-badge ${artifact.status === 'VERIFIED' ? 'bg-status-success/20 text-status-success' :
                            artifact.status === 'REJECTED' ? 'bg-status-error/20 text-status-error' :
                                'bg-status-warning/20 text-status-warning'
                        }`}>
                        {artifact.status}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Artifact Details */}
                <div className="space-y-6">
                    <div className="card">
                        <h3 className="text-xl font-semibold mb-4">Metadata</h3>
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <dt className="label">Artist / Creator</dt>
                                <dd className="text-text-primary">{artifact.creator || 'Unknown'}</dd>
                            </div>
                            <div>
                                <dt className="label">Year / Period</dt>
                                <dd className="text-text-primary">{artifact.year || 'N/A'}</dd>
                            </div>
                            <div>
                                <dt className="label">Medium</dt>
                                <dd className="text-text-primary">{artifact.medium || 'N/A'}</dd>
                            </div>
                            <div>
                                <dt className="label">Dimensions</dt>
                                <dd className="text-text-primary">{artifact.dimensions || 'N/A'}</dd>
                            </div>
                            <div className="sm:col-span-2">
                                <dt className="label">Provenance</dt>
                                <dd className="text-text-primary whitespace-pre-wrap">{artifact.provenance || 'N/A'}</dd>
                            </div>
                            <div className="sm:col-span-2">
                                <dt className="label">Condition Report</dt>
                                <dd className="text-text-primary whitespace-pre-wrap">{artifact.conditionReport || 'N/A'}</dd>
                            </div>
                            <div>
                                <dt className="label">Storage</dt>
                                <dd className="text-text-primary">{artifact.storageEnv || 'N/A'}</dd>
                            </div>
                            <div>
                                <dt className="label">Owner</dt>
                                <dd className="text-text-primary">{artifact.owner.name} ({artifact.owner.email})</dd>
                            </div>
                        </dl>
                    </div>

                    {/* Valuation Module */}
                    <ValuationCard
                        currentValuation={(artifact as any).currentValuation}
                        history={(artifact as any).valuations || []}
                    />

                    {/* Images */}
                    <div className="card">
                        <h3 className="text-xl font-semibold mb-4">Images</h3>
                        {artifact.images.length > 0 ? (
                            <div className="grid grid-cols-2 gap-4">
                                {artifact.images.map((img: { id: string; url: string }) => (
                                    <div key={img.id} className="relative h-48 w-full overflow-hidden rounded-sm bg-bg-secondary">
                                        <Image
                                            src={img.url}
                                            alt="Artifact Image"
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-text-secondary">No images uploaded.</p>
                        )}
                    </div>

                    {/* Documents */}
                    <div className="card">
                        <h3 className="text-xl font-semibold mb-4">Documents</h3>
                        {artifact.documents.length > 0 ? (
                            <ul className="list-disc pl-5 space-y-2">
                                {artifact.documents.map((doc: { id: string; url: string }) => (
                                    <li key={doc.id} className="text-accent-gold">
                                        <a href={doc.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                            View Document
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-text-secondary">No documents uploaded.</p>
                        )}
                    </div>
                </div>

                {/* Review Form */}
                <div className="space-y-6">
                    <div className="card sticky top-8">
                        <h3 className="text-2xl font-semibold mb-6">Expert Evaluation</h3>

                        {isReviewed ? (
                            <div className="bg-bg-secondary p-4 rounded-sm">
                                <p className="text-text-secondary mb-4">This artifact has been reviewed.</p>
                                {(artifact as any).certificate && (
                                    <dl className="grid grid-cols-1 gap-4">
                                        <div>
                                            <dt className="label">Authenticity Score</dt>
                                            <dd className="text-text-primary font-semibold">{(artifact as any).certificate.authenticityScore}/100</dd>
                                        </div>
                                        <div>
                                            <dt className="label">Health Score</dt>
                                            <dd className="text-text-primary font-semibold">{(artifact as any).certificate.healthScore}/100</dd>
                                        </div>
                                        <div>
                                            <dt className="label">Quality Grade</dt>
                                            <dd className="text-text-primary font-semibold">{(artifact as any).certificate.qualityGrade}</dd>
                                        </div>
                                        <div>
                                            <dt className="label">Notes</dt>
                                            <dd className="text-text-primary whitespace-pre-wrap">{(artifact as any).certificate.notes || (artifact as any).expertNotes}</dd>
                                        </div>
                                    </dl>
                                )}
                                {!(artifact as any).certificate && (artifact as any).expertNotes && (
                                    <div className="mt-4">
                                        <p className="label">Rejection Notes:</p>
                                        <p className="text-text-primary whitespace-pre-wrap">{(artifact as any).expertNotes}</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <ReviewForm artifactId={artifact.id} />
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
