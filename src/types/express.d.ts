/**
 * Augments Express's Request type with the fields the Telegram auth
 * middleware will attach once it is wired into protected routes. No
 * route in this phase uses req.telegramUser — this declaration exists
 * so the middleware below compiles against a typed contract now, rather
 * than the auth module and its consumers being designed twice.
 */
export interface TelegramUser {
  id: number;
  firstName: string;
  username?: string;
  photoUrl?: string;
}

declare global {
  namespace Express {
    interface Request {
      telegramUser?: TelegramUser;
    }
  }
}

export {};