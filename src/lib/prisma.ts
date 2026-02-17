import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

let prismaInstance: PrismaClient

if (!globalForPrisma.prisma) {
    const databaseUrl = process.env.DATABASE_URL?.replace('file:', '') || './dev.db'
    const adapter = new PrismaBetterSqlite3({ url: databaseUrl })
    prismaInstance = new PrismaClient({ adapter })
    globalForPrisma.prisma = prismaInstance
} else {
    prismaInstance = globalForPrisma.prisma
}

export const prisma = prismaInstance
