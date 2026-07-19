import { env } from '@/config/env';
import { verifyTelegramInitData } from '@/services/telegram-verification.service';
import { toSafeUser, upsertUserFromTelegram, type SafeUser } from '@/services/user.service';
import { signAccessToken } from '@/lib/jwt';

export interface AuthSessionResult {
  token: string;
  user: SafeUser;
}

/**
 * Full session-creation flow: verify Telegram initData, upsert the
 * user, issue a signed JWT. This is the only place these three steps
 * are composed — the controller stays a thin HTTP adapter.
 */
export async function createAuthSession(initData: string): Promise<AuthSessionResult> {
  const telegramUser = verifyTelegramInitData(initData, env.BOT_TOKEN);
  const user = await upsertUserFromTelegram(telegramUser);

  const token = signAccessToken({
    sub: user.id,
    telegramId: user.telegramId.toString(),
  });

  return {
    token,
    user: toSafeUser(user),
  };
}