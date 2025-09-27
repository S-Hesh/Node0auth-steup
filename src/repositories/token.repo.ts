import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Literal union matching your Prisma enum
export type TokenType = 'EMAIL_VERIFY' | 'PASSWORD_RESET';
export const TokenTypeValues = {
  EMAIL_VERIFY: 'EMAIL_VERIFY' as TokenType,
  PASSWORD_RESET: 'PASSWORD_RESET' as TokenType,
} as const;

export const tokenRepo = {
  create: (
    userId: string | null,
    type: TokenType,
    token: string,
    expiresAt: Date
  ) => {
    // 🔑 Only include userId when it exists to satisfy Prisma's XOR type
    const data: any = { type, token, expiresAt, ...(userId ? { userId } : {}) };
    return prisma.token.create({ data });
  },

  find: (type: TokenType, token: string) =>
    prisma.token.findFirst({ where: { type, token } }),

  delete: (id: string) => prisma.token.delete({ where: { id } }),
};
