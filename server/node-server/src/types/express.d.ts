import type { UserRow } from '../features/users/users.types';

declare global {
  namespace Express {
    interface Request {
      user?: UserRow;
    }
  }
}

export {};
