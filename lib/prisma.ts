import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from '@/app/generated/contract.d.js';
import contractJson from '@/app/generated/contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

function createClient() {
  return postgres({
    contract,
    url: process.env['DATABASE_URL']!,
  });
}

type PrismaClient = ReturnType<typeof createClient>;

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}
