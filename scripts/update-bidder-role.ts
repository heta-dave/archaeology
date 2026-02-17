import { prisma } from '../src/lib/prisma';

async function updateBidderRole() {
    try {
        const user = await prisma.user.update({
            where: {
                email: 'bidder1@example.com'
            },
            data: {
                role: 'BIDDER'
            }
        });

        console.log('✅ Successfully updated user role to BIDDER');
        console.log('User:', user.email, '- Role:', user.role);
    } catch (error: any) {
        console.error('❌ Error updating user:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

updateBidderRole();
