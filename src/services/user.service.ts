import type { User } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { ApiError } from '@/utils/api-error';
import type { TelegramUser } from '@/types/telegram.types';

/**
 * The user shape returned to clients. Never the raw Prisma `User` model
 * directly — this excludes internal fields (isActive, createdAt,
 * updatedAt) and converts the BigInt telegramId to a string, since
 * BigInt cannot be serialized by JSON.stringify.
 */
export interface SafeUser {
  id: string;
  telegramId: string;
  username: string | null;
  firstName: string;
  coins: number;
  mmr: number;
  rank: string;
  wins: number;
  losses: number;
  freezeCount: number;
  shieldCount: number;
}

export function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    telegramId: user.telegramId.toString(),
    username: user.username,
    firstName: user.firstName,
    coins: user.coins,
    mmr: user.mmr,
    rank: user.rank,
    wins: user.wins,
    losses: user.losses,
    freezeCount: user.freezeCount,
    shieldCount: user.shieldCount,
  };
}

/**
 * Creates a new user on first login, or updates username/firstName on
 * every subsequent login (Telegram allows users to change either at
 * any time). All other fields (coins, mmr, wins, etc.) are left
 * untouched on update — this is an identity sync, not a stats reset.
 */
export async function upsertUserFromTelegram(telegramUser: TelegramUser): Promise<User> {
  const telegramId = BigInt(telegramUser.id);

  return prisma.user.upsert({
    where: { telegramId },
    update: {
      username: telegramUser.username ?? null,
      firstName: telegramUser.firstName,
    },
    create: {
      telegramId,
      username: telegramUser.username ?? null,
      firstName: telegramUser.firstName,
    },
  });
}

export async function getUserById(id: string): Promise<User> {
  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('This account has been deactivated');
  }

  return user;
}