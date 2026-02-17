
'use server'

import { placeBid } from "@/lib/auction";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function submitBid(prevState: any, formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) {
        return { message: "You must be logged in to bid." };
    }

    const artifactId = formData.get('artifactId') as string;
    const amount = Number(formData.get('amount'));

    if (!artifactId || !amount || isNaN(amount)) {
        return { message: "Invalid bid data." };
    }

    try {
        await placeBid(artifactId, session.user.id, amount);
        return { message: "Bid placed successfully!", success: true };
    } catch (error: any) {
        return { message: error.message || "Failed to place bid." };
    }
}
