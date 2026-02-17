'use server'

import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'

const artifactSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().min(1, 'Description is required'),
    creator: z.string().optional(),
    year: z.coerce.number().optional(),
    medium: z.string().optional(),
    dimensions: z.string().optional(),
    provenance: z.string().optional(),
    conditionReport: z.string().optional(),
    storageEnv: z.string().optional(),
})

async function uploadFile(file: File): Promise<string> {
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`
    const filename = `${file.name.replace(/\.[^/.]+$/, "")}-${uniqueSuffix}${file.name.substring(file.name.lastIndexOf('.'))}`
    const uploadDir = join(process.cwd(), 'public', 'uploads')

    try {
        await mkdir(uploadDir, { recursive: true })
    } catch {
        // Ignore error if directory exists
    }

    const path = join(uploadDir, filename)
    await writeFile(path, buffer)
    return `/uploads/${filename}`
}

export async function createArtifact(prevState: { message?: string; errors?: Record<string, string[]> } | null, formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) {
        return { message: "Not authenticated" };
    }

    const rawData = {
        title: formData.get('title'),
        description: formData.get('description'),
        creator: formData.get('creator'),
        year: formData.get('year'),
        medium: formData.get('medium'),
        dimensions: formData.get('dimensions'),
        provenance: formData.get('provenance'),
        conditionReport: formData.get('conditionReport'),
        storageEnv: formData.get('storageEnv'),
    }

    const validatedFields = artifactSchema.safeParse(rawData)

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Missing Fields. Failed to Create Artifact.',
        }
    }

    const imageFiles = formData.getAll('images') as File[]
    const documentFiles = formData.getAll('documents') as File[]

    const validImages = imageFiles.filter(f => f.size > 0 && f.name !== 'undefined');
    const validDocuments = documentFiles.filter(f => f.size > 0 && f.name !== 'undefined');

    const imageUrls: string[] = []
    for (const file of validImages) {
        try {
            const url = await uploadFile(file)
            imageUrls.push(url)
        } catch (error) {
            console.error("Failed to upload image:", error)
            return { message: "Failed to upload image." }
        }
    }

    const docUrls: string[] = []
    for (const file of validDocuments) {
        try {
            const url = await uploadFile(file)
            docUrls.push(url)
        } catch (error) {
            console.error("Failed to upload document:", error)
            return { message: "Failed to upload document." }
        }
    }

    try {
        await prisma.artifact.create({
            data: {
                ...validatedFields.data,
                owner: {
                    connect: { id: session.user.id }
                },
                status: 'PENDING_VERIFICATION',
                images: {
                    create: imageUrls.map(url => ({ url })),
                },
                documents: {
                    create: docUrls.map(url => ({ url })),
                },
            },
        })

        // Revalidate the seller dashboard to show the new artifact
        revalidatePath('/dashboard/seller')

        // Redirect to seller dashboard (this throws NEXT_REDIRECT which is expected)
        redirect('/dashboard/seller')
    } catch (error) {
        // Check if this is a Next.js redirect (which is expected behavior)
        if (error && typeof error === 'object' && 'digest' in error && String(error.digest).startsWith('NEXT_REDIRECT')) {
            // Re-throw redirect errors as they are intentional
            throw error
        }

        // Handle actual database errors
        console.error("Database Error:", error)
        return {
            message: 'Database Error: Failed to Create Artifact.',
        }
    }
}
