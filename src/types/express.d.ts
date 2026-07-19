/**
 * Augments Express's Request type with the authenticated user attached
 * by the JWT `authenticate` middleware (src/middlewares/auth.middleware.ts).
 * This carries only the minimal identity encoded in the JWT — controllers
 * that need full, current user data fetch it fresh via user.service.
 */
export interface AuthenticatedUser {
  id: string;
  telegramId: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export {};