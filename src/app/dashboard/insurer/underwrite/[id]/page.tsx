
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { issuePolicy } from "./actions";
import ValuationCard from "@/components/ValuationCard";

export default async function UnderwritePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    const artifact = await prisma.artifact.findUnique({
        where: { id },
        include: {
            certificate: true,
            owner: { select: { name: true, email: true } },
            valuations: {
                orderBy: { date: 'desc' }
            },
            policies: {
                where: { status: 'ACTIVE' },
                orderBy: { endDate: 'desc' },
                take: 1
            }
        },
    });

    if (!artifact) {
        return <div>Artifact not found.</div>;
    }

    // Cast for strict typing if needed, though here we just access properties safe to exist
    const certificate = (artifact as { certificate: { authenticityScore: number; healthScore: number; qualityGrade: string; notes?: string | null } | null }).certificate;
    const activePolicy = (artifact as { policies: Array<{ id: string; policyNumber: string; endDate: Date; riskCategory: string; coverageAmount: number; premium: number }> }).policies?.[0];

    // Generate policy number on server side to avoid impure function calls during render
    const randomSuffix = crypto.randomUUID().slice(-6);
    const generatedPolicyNumber = activePolicy
        ? `RENEW-${randomSuffix}`
        : `POL-${randomSuffix}`;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="md:flex md:items-center md:justify-between mb-8">
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-x-4">
                        <Link href="/dashboard/insurer" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                            &larr; Back to Dashboard
                        </Link>
                        <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
                            Underwrite: {artifact.title}
                        </h1>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-2">
                {/* Risk Profile / Artifact Details */}
                <div className="space-y-6">
                    <div className="bg-white shadow sm:rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Risk Profile</h3>
                            {certificate ? (
                                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                                    <div className="sm:col-span-1">
                                        <dt className="text-sm font-medium text-gray-500">Authenticity Score</dt>
                                        <dd className="mt-1 text-2xl font-bold text-gray-900">{certificate.authenticityScore}/100</dd>
                                    </div>
                                    <div className="sm:col-span-1">
                                        <dt className="text-sm font-medium text-gray-500">Health Score</dt>
                                        <dd className="mt-1 text-2xl font-bold text-gray-900">{certificate.healthScore}/100</dd>
                                    </div>
                                    <div className="sm:col-span-1">
                                        <dt className="text-sm font-medium text-gray-500">Quality Grade</dt>
                                        <dd className="mt-1 text-2xl font-bold text-indigo-600">{certificate.qualityGrade}</dd>
                                    </div>
                                    <div className="sm:col-span-2 border-t border-gray-100 pt-4">
                                        <dt className="text-sm font-medium text-gray-500">Expert Condition Notes</dt>
                                        <dd className="mt-1 text-sm text-gray-900">{certificate.notes || 'No notes available.'}</dd>
                                    </div>
                                </dl>
                            ) : (
                                <div className="rounded-md bg-yellow-50 p-4">
                                    <div className="flex">
                                        <div className="ml-3">
                                            <h3 className="text-sm font-medium text-yellow-800">No Certificate Found</h3>
                                            <div className="mt-2 text-sm text-yellow-700">
                                                <p>This artifact has not been verified yet. Risk assessment may be inaccurate.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Valuation Module */}
                    <ValuationCard
                        currentValuation={(artifact as { currentValuation?: number | null }).currentValuation}
                        history={(artifact as { valuations: Array<{ id: string; amount: number; date: Date; reason: string }> }).valuations || []}
                    />

                    <div className="bg-white shadow sm:rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Artifact Details</h3>
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                                <div className="sm:col-span-1">
                                    <dt className="text-sm font-medium text-gray-500">Artist / Creator</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{(artifact as { creator?: string | null }).creator || 'Unknown'}</dd>
                                </div>
                                <div className="sm:col-span-1">
                                    <dt className="text-sm font-medium text-gray-500">Year</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{(artifact as { year?: number | null }).year || 'N/A'}</dd>
                                </div>
                                <div className="sm:col-span-2">
                                    <dt className="text-sm font-medium text-gray-500">Provenance</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{(artifact as { provenance?: string | null }).provenance || 'N/A'}</dd>
                                </div>
                                <div className="sm:col-span-2">
                                    <dt className="text-sm font-medium text-gray-500">Storage Environment</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{(artifact as { storageEnv?: string | null }).storageEnv || 'N/A'}</dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>

                {/* Policy Issuance / Renewal Form */}
                <div className="space-y-6">
                    <div className="bg-white shadow sm:rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            {activePolicy ? (
                                <div className="mb-6 bg-blue-50 border-l-4 border-blue-400 p-4">
                                    <div className="flex">
                                        <div className="ml-3">
                                            <h3 className="text-sm font-medium text-blue-800">Active Policy Found</h3>
                                            <p className="text-sm text-blue-700 mt-1">
                                                Policy <strong>{activePolicy.policyNumber}</strong> is active until {new Date(activePolicy.endDate).toLocaleDateString()}.
                                                Submitting this form will <strong>RENEW</strong> the coverage.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : null}

                            <h3 className="text-lg font-semibold leading-6 text-gray-900 mb-6">
                                {activePolicy ? 'Renew Insurance Policy' : 'Issue Insurance Policy'}
                            </h3>
                            {/* eslint-disable-next-line @typescript-eslint/no-misused-promises */}
                            <form action={issuePolicy.bind(null, null)} className="space-y-6">
                                <input type="hidden" name="artifactId" value={artifact.id} />
                                <input type="hidden" name="actionType" value={activePolicy ? 'RENEW' : 'ISSUE'} />

                                <div>
                                    <label htmlFor="policyNumber" className="block text-sm font-medium leading-6 text-gray-900">
                                        Policy Number
                                    </label>
                                    <div className="mt-2">
                                        <input
                                            type="text"
                                            name="policyNumber"
                                            id="policyNumber"
                                            required
                                            defaultValue={generatedPolicyNumber}
                                            className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="startDate" className="block text-sm font-medium leading-6 text-gray-900">
                                            Start Date
                                        </label>
                                        <input
                                            type="date"
                                            name="startDate"
                                            id="startDate"
                                            required
                                            defaultValue={
                                                activePolicy
                                                    ? new Date(new Date(activePolicy.endDate).setDate(new Date(activePolicy.endDate).getDate() + 1)).toISOString().split('T')[0]
                                                    : new Date().toISOString().split('T')[0]
                                            }
                                            className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="endDate" className="block text-sm font-medium leading-6 text-gray-900">
                                            End Date (Renewal)
                                        </label>
                                        <input
                                            type="date"
                                            name="endDate"
                                            id="endDate"
                                            required
                                            defaultValue={
                                                activePolicy
                                                    ? new Date(new Date(activePolicy.endDate).setFullYear(new Date(activePolicy.endDate).getFullYear() + 1)).toISOString().split('T')[0]
                                                    : new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
                                            }
                                            className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="riskCategory" className="block text-sm font-medium leading-6 text-gray-900">
                                        Risk Category
                                    </label>
                                    <select
                                        id="riskCategory"
                                        name="riskCategory"
                                        defaultValue={activePolicy?.riskCategory || 'Low'}
                                        className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                    >
                                        <option value="Low">Low Risk</option>
                                        <option value="Medium">Medium Risk</option>
                                        <option value="High">High Risk</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="coverageAmount" className="block text-sm font-medium leading-6 text-gray-900">
                                            Coverage Amount ($)
                                        </label>
                                        <input
                                            type="number"
                                            name="coverageAmount"
                                            id="coverageAmount"
                                            min="0"
                                            step="100"
                                            required
                                            defaultValue={activePolicy?.coverageAmount}
                                            className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="premium" className="block text-sm font-medium leading-6 text-gray-900">
                                            Annual Premium ($)
                                        </label>
                                        <input
                                            type="number"
                                            name="premium"
                                            id="premium"
                                            min="0"
                                            step="10"
                                            required
                                            defaultValue={activePolicy?.premium}
                                            className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-gray-200">
                                    <button
                                        type="submit"
                                        className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                                    >
                                        {activePolicy ? 'Renew Policy' : 'Issue Policy & Activate Coverage'}
                                    </button>
                                </div>

                            </form>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
