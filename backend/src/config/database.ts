import { PrismaClient } from "@prisma/client";

// Patrón singleton para evitar múltiples conexiones en desarrollo (hot-reload)
declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: PrismaClient | undefined;
}

export const prisma = global.prismaGlobal || new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.prismaGlobal = prisma;
}
