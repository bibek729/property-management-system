import 'express';

type User = Omit<typeof users.$inferSelect, 'hash'>;

declare global {
  namespace Express {
    interface User {
      id: number;
      email: string;
      role: 'admin' | 'tenant' | 'owner' | 'employee';
      firstName: string;
      lastName: string;
      phoneNumber?: string;
      address?: string;
      dateOfBirth?: string;
    }

    interface Request {
      user?: User;
    }
  }
}

export {};
