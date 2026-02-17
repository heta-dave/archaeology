
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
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

    console.log({ seller, expert, insurer, bidder, artifact });
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
