'use server'

import { signIn, signOut } from '@/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const RegisterSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['SELLER', 'EXPERT', 'INSURER', 'PUBLIC']),
    name: z.string().optional(),
})

export async function authenticate(prevState: string | undefined, formData: FormData) {
    try {
        const result = await signIn('credentials', {
            ...Object.fromEntries(formData),
            redirect: false,
        });

        if (result?.error) {
            return 'Invalid credentials. Please try again.';
        }

        // Success - need to manually redirect since we set redirect: false
        // Use window.location or return success and handle in component
        return 'success';
    } catch (error) {
        console.error('Authentication error:', error);
        return 'An error occurred during authentication.';
    }
}

export async function register(prevState: string | undefined, formData: FormData) {
    const validatedFields = RegisterSchema.safeParse({
        email: formData.get('email'),
        password: formData.get('password'),
        role: formData.get('role'),
        name: formData.get('name'),
    })

    if (!validatedFields.success) {
        return 'Invalid fields'
    }

    const { email, password, role, name } = validatedFields.data
    const hashedPassword = await bcrypt.hash(password, 10)

    try {
        await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                role,
                name,
            },
        })
    } catch {
        return 'User already exists'
    }

    // Auto login after register? Or redirect to login.
    // For now, redirect to login via client or just return success
    return 'Success'
}

export async function logOut() {
    await signOut()
}
