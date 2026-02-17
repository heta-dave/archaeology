import { prisma } from "@/lib/prisma";
import Image from "next/image";
import PrintButton from "@/components/PrintButton";

export default async function CertificatePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const certificate = await prisma.certificate.findUnique({
        where: { id },
        include: {
            artifact: {
                include: {
                    images: true
                }
            },
            verifier: {
                select: { name: true, email: true }
            }
        }
    });

    if (!certificate) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-900">404</h1>
                    <p className="mt-2 text-lg text-gray-600">Certificate not found.</p>
                </div>
            </div>
        );
    }

    const { artifact } = certificate;
    const mainImage = artifact.images[0]?.url;

    return (
        <div className="min-h-screen bg-gray-100 py-12 flex flex-col items-center justify-center print:bg-white print:py-0">

            {/* Action Bar - Hidden when printing */}
            <div className="mb-8 print:hidden">
                <PrintButton />
            </div>

            {/* Certificate Container */}
            <div className="bg-white w-full max-w-[210mm] min-h-[297mm] p-12 shadow-2xl relative flex flex-col print:shadow-none print:w-full print:h-full print:p-0">

                {/* Border / Frame */}
                <div className="absolute inset-4 border-4 border-double border-gray-800 pointer-events-none print:inset-0" />

                <div className="relative z-10 flex-1 flex flex-col items-center text-center space-y-8 px-8 py-12">

                    {/* Header */}
                    <div className="space-y-4">
                        <h1 className="text-4xl font-serif text-gray-900 uppercase tracking-widest border-b-2 border-gray-900 pb-4 inline-block">
                            Certificate of Authenticity
                        </h1>
                        <p className="text-sm text-gray-500 uppercase tracking-wider">
                            Preservation Asset System
                        </p>
                    </div>

                    {/* Certificate ID */}
                    <div className="text-xs text-gray-400 font-mono">
                        ID: {certificate.id}
                    </div>

                    {/* Main Content */}
                    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-12 text-left mt-8 print:grid-cols-2">
                        {/* Image Section */}
                        <div className="flex flex-col items-center justify-center">
                            {mainImage ? (
                                <div className="relative w-full aspect-[3/4] border-4 border-gray-900 shadow-lg print:shadow-none">
                                    <Image
                                        src={mainImage}
                                        alt={artifact.title}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                            ) : (
                                <div className="w-full aspect-[3/4] bg-gray-100 flex items-center justify-center border-4 border-gray-200 text-gray-400">
                                    No Image Available
                                </div>
                            )}
                        </div>

                        {/* Details Section */}
                        <div className="space-y-6 flex flex-col justify-center">
                            <div>
                                <h2 className="text-2xl font-serif font-bold text-gray-900 italic">
                                    "{artifact.title}"
                                </h2>
                                <p className="text-lg text-gray-700 mt-1">
                                    by <span className="font-semibold">{artifact.creator || 'Unknown Artist'}</span>
                                </p>
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="grid grid-cols-3 border-b border-gray-200 py-2">
                                    <span className="font-semibold text-gray-500">Year</span>
                                    <span className="col-span-2 text-gray-900">{artifact.year || 'N/A'}</span>
                                </div>
                                <div className="grid grid-cols-3 border-b border-gray-200 py-2">
                                    <span className="font-semibold text-gray-500">Medium</span>
                                    <span className="col-span-2 text-gray-900">{artifact.medium || 'N/A'}</span>
                                </div>
                                <div className="grid grid-cols-3 border-b border-gray-200 py-2">
                                    <span className="font-semibold text-gray-500">Dimensions</span>
                                    <span className="col-span-2 text-gray-900">{artifact.dimensions || 'N/A'}</span>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-6 border border-gray-200 rounded-lg print:bg-transparent print:border-gray-900">
                                <div className="grid grid-cols-2 gap-4 text-center">
                                    <div>
                                        <div className="text-3xl font-bold text-gray-900">{certificate.authenticityScore}</div>
                                        <div className="text-xs uppercase tracking-wider text-gray-500 mt-1">Authenticity</div>
                                    </div>
                                    <div>
                                        <div className="text-3xl font-bold text-gray-900">{certificate.healthScore}</div>
                                        <div className="text-xs uppercase tracking-wider text-gray-500 mt-1">Health</div>
                                    </div>
                                </div>
                                <div className="mt-6 text-center border-t border-gray-200 pt-4 print:border-gray-900">
                                    <span className="text-5xl font-serif font-bold text-indigo-900 print:text-black">
                                        Grade {certificate.qualityGrade}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer / Signatures */}
                    <div className="w-full mt-auto pt-12">
                        <div className="grid grid-cols-2 gap-12">
                            <div className="text-center">
                                <div className="h-16 border-b border-gray-400 mb-2 flex items-end justify-center">
                                    <span className="font-cursive text-2xl text-gray-600 italic">
                                        {certificate.verifier.name}
                                    </span>
                                </div>
                                <p className="text-xs uppercase tracking-widest text-gray-500">Verified By</p>
                            </div>
                            <div className="text-center">
                                <div className="h-16 border-b border-gray-400 mb-2 flex items-end justify-center">
                                    <span className="text-sm text-gray-900">
                                        {new Date(certificate.issuedAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className="text-xs uppercase tracking-widest text-gray-500">Issue Date</p>
                            </div>
                        </div>

                        <div className="mt-8 text-center">
                            <p className="text-xs text-gray-400">
                                Valid until: {certificate.expiryDate ? new Date(certificate.expiryDate).toLocaleDateString() : 'N/A'}
                            </p>
                        </div>
                    </div>

                    {/* Seal */}
                    <div className="absolute bottom-8 right-8 w-24 h-24 opacity-80 print:opacity-100">
                        <div className="w-full h-full rounded-full border-4 border-indigo-900 flex items-center justify-center bg-indigo-50 print:bg-transparent print:border-black">
                            <div className="text-[10px] font-bold text-indigo-900 text-center uppercase leading-tight transform -rotate-12 print:text-black">
                                Official<br />Certified<br />Asset
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
