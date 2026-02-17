
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function GET() {
    try {
        const password = await bcrypt.hash('password123', 10);

        // 1. Create Users
        const seller = await prisma.user.upsert({
            where: { email: 'seller@example.com' },
            update: {},
            create: {
                email: 'seller@example.com',
                name: 'Alice Seller',
                password,
                role: 'SELLER',
            },
        });

        const expert = await prisma.user.upsert({
            where: { email: 'expert@example.com' },
            update: {},
            create: {
                email: 'expert@example.com',
                name: 'Dr. Bob Expert',
                password,
                role: 'EXPERT',
            },
        });

        const insurer = await prisma.user.upsert({
            where: { email: 'insurer@example.com' },
            update: {},
            create: {
                email: 'insurer@example.com',
                name: 'Carol Insurer',
                password,
                role: 'INSURER',
            },
        });

        const bidder = await prisma.user.upsert({
            where: { email: 'bidder@example.com' },
            update: {},
            create: {
                email: 'bidder@example.com',
                name: 'David Bidder',
                password,
                role: 'SELLER',
            },
        });

        // 2. Create Artifact
        const artifact = await prisma.artifact.create({
            data: {
                title: 'Ming Dynasty Era Vase',
                description: 'A blue and white porcelain vase from the Ming Dynasty, featuring intricate dragon motifs.',
                creator: 'Unknown Master',
                year: 1420,
                period: 'Ming Dynasty',
                culture: 'Chinese',
                medium: 'Porcelain',
                dimensions: '40cm x 20cm',
                conditionReport: 'Excellent condition, minor crazing on the base.',
                status: 'PENDING_VERIFICATION',
                ownerId: seller.id,
                images: {
                    create: [
                        { url: 'https://placehold.co/600x800/png?text=Ming+Vase' }
                    ]
                }
            },
        });

        return NextResponse.json({
            success: true,
            message: "Database seeded successfully!",
            data: {
                users: { seller: seller.email, expert: expert.email, insurer: insurer.email, bidder: bidder.email },
                artifact: artifact.title
            }
        });
    } catch (error) {
        console.error("Seeding error:", error);
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}
