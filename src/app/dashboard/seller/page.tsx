import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import SellerDashboardClient from "./SellerDashboardClient";

// Force dynamic rendering to prevent stale data
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function SellerDashboard() {
    const session = await auth();

    if (session?.user?.role !== "SELLER") {
        redirect("/dashboard");
    }

    const myArtifacts = await prisma.artifact.findMany({
        where: {
            ownerId: session.user.id
        },
        include: {
            images: true,
            certificate: true,
            bids: {
                orderBy: { amount: 'desc' },
                take: 1
            }
        },
        orderBy: { createdAt: 'desc' }
    });

    return <SellerDashboardClient myArtifacts={myArtifacts} />;
}
