import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const userRepo = {
  findByEmail: (email: string) =>
    prisma.user.findUnique({ where: { email } }),

  createLocal: (email: string, password: string, name?: string | null) =>
    prisma.user.create({
      data: {
        email,
        password,
        // name is nullable in schema => pass string|null, or omit entirely
        ...(typeof name !== 'undefined' ? { name } : {}),
      },
    }),

  /**
   * Upsert a user by email and ensure the OAuth provider link exists.
   * `name` is nullable; include it only when provided to avoid `undefined`.
   */
  upsertOAuthUser: (
    provider: string,
    providerAccountId: string,
    email: string,
    name?: string | null
  ) =>
    prisma.user.upsert({
      where: { email },
      create: {
        email,
        ...(typeof name !== 'undefined' ? { name } : {}),
        providers: {
          create: { provider, providerAccountId },
        },
      },
      update: {
        ...(typeof name !== 'undefined' ? { name } : {}),
        providers: {
          upsert: {
            where: {
              provider_providerAccountId: { provider, providerAccountId },
            },
            update: {},
            create: { provider, providerAccountId },
          },
        },
      },
    }),
};
