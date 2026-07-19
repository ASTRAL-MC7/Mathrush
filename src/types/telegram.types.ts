/**
 * Shape of a Telegram user as extracted from a verified initData payload.
 * This is the trusted, parsed representation — never the raw Telegram
 * wire format (snake_case fields like first_name, photo_url).
 */
export interface TelegramUser {
  id: number;
  firstName: string;
  username?: string;
  photoUrl?: string;
}