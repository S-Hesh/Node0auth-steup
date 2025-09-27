import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function addDays(d: Date, days: number) {
  return new Date(d.getTime() + days * 24 * 60 * 60 * 1000);
}

export const sessionRepo = {
  create: (
    userId: string,
    jti: string,
    ttlDays: number,
    meta?: { ip?: string; ua?: string }
  ) => {
    const expiresAt = addDays(new Date(), Math.max(1, Number(ttlDays) || 1));
    return prisma.session.create({
      data: {
        userId,
        jti,
        // nullable columns must receive string | null (NOT undefined)
        ip: meta?.ip ?? null,
        userAgent: meta?.ua ?? null,
        expiresAt,
      },
    });
  },

  isActive: async (jti: string) => {
    const s = await prisma.session.findFirst({
      where: { jti, revokedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true },
    });
    return !!s;
  },

  revokeByJti: (jti: string) =>
    prisma.session.updateMany({
      where: { jti, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
};
